import hashlib
import hmac
import uuid

import razorpay
from django.conf import settings
from django.db import transaction
from django.db.models import F, Sum
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.catalog.models import Product, ProductVariant

from .models import Inquiry, Order, OrderItem
from .serializers import (
    CheckoutCreateSerializer,
    InquirySerializer,
    OrderSerializer,
    PaymentVerifySerializer,
)

FREE_SHIPPING_THRESHOLD_INR = 2499
STANDARD_SHIPPING_INR = 149


def generate_order_number() -> str:
    return f"NXT-{uuid.uuid4().hex[:8].upper()}"


class CheckoutView(APIView):
    permission_classes = [permissions.AllowAny]

    @transaction.atomic
    def post(self, request):
        serializer = CheckoutCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        variant_ids = [item["variant_id"] for item in data["items"]]
        variants = {
            v.id: v
            for v in ProductVariant.objects.select_for_update()
            .select_related("product")
            .filter(id__in=variant_ids, product__is_active=True)
        }

        if len(variants) != len(set(variant_ids)):
            return Response(
                {"detail": "One or more selected fragrance variants are unavailable."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        subtotal_inr = 0
        resolved_items = []
        for entry in data["items"]:
            variant = variants[entry["variant_id"]]
            qty = entry["quantity"]
            if variant.stock_qty < qty:
                return Response(
                    {
                        "detail": f"Insufficient stock for {variant.product.name} ({variant.volume_label}). Available: {variant.stock_qty}."
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )
            subtotal_inr += variant.price_inr * qty
            resolved_items.append((variant, qty))

        shipping_inr = 0 if subtotal_inr >= FREE_SHIPPING_THRESHOLD_INR else STANDARD_SHIPPING_INR
        total_inr = subtotal_inr + shipping_inr

        payment_method = data["payment_method"]
        order_number = generate_order_number()

        has_razorpay_keys = bool(settings.RAZORPAY_KEY_ID and settings.RAZORPAY_KEY_SECRET)
        razorpay_order_id = ""
        payment_mode = "whatsapp_concierge"

        if payment_method == "razorpay":
            if not has_razorpay_keys and not settings.DEBUG:
                return Response({"detail": "Online checkout is currently unavailable."}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
            if has_razorpay_keys:
                client = razorpay.Client(
                    auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET)
                )
                rp_order = client.order.create(
                    {
                        "amount": total_inr * 100,
                        "currency": "INR",
                        "receipt": order_number,
                        "notes": {
                            "brand": "Nextora Parfums",
                            "customer_email": data["email"],
                        },
                    }
                )
                razorpay_order_id = rp_order["id"]
                payment_mode = "razorpay_test_keys"
            else:
                razorpay_order_id = f"order_test_{uuid.uuid4().hex[:12]}"
                payment_mode = "simulated_test_mode"

        order = Order.objects.create(
            order_number=order_number,
            user=request.user if request.user.is_authenticated else None,
            customer_name=data["customer_name"],
            email=data["email"],
            phone=data["phone"],
            shipping_address=data["shipping_address"],
            city=data["city"],
            state=data["state"],
            pincode=data["pincode"],
            notes=data.get("notes", ""),
            status="pending",
            payment_method=payment_method,
            payment_mode=payment_mode,
            subtotal_inr=subtotal_inr,
            shipping_inr=shipping_inr,
            total_inr=total_inr,
            razorpay_order_id=razorpay_order_id,
        )

        for variant, qty in resolved_items:
            OrderItem.objects.create(
                order=order,
                variant=variant,
                product_name=variant.product.name,
                volume_label=variant.volume_label,
                sku=variant.sku,
                unit_price_inr=variant.price_inr,
                quantity=qty,
            )
            if payment_method == "whatsapp_concierge":
                ProductVariant.objects.filter(pk=variant.pk).update(
                    stock_qty=F("stock_qty") - qty
                )

        return Response(
            {
                "order": OrderSerializer(order).data,
                "razorpay": {
                    "key_id": settings.RAZORPAY_KEY_ID if has_razorpay_keys else "rzp_test_nextora_demo",
                    "order_id": razorpay_order_id,
                    "amount_paise": total_inr * 100,
                    "currency": "INR",
                    "mode": payment_mode,
                },
            },
            status=status.HTTP_201_CREATED,
        )


class VerifyPaymentView(APIView):
    permission_classes = [permissions.AllowAny]

    @transaction.atomic
    def post(self, request):
        serializer = PaymentVerifySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        order = generics.get_object_or_404(
            Order.objects.select_for_update(),
            order_number=data["order_number"],
        )

        if order.payment_method != "razorpay" or order.razorpay_order_id != data["razorpay_order_id"]:
            return Response(
                {"detail": "Mismatched Razorpay order ID."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        has_razorpay_keys = bool(settings.RAZORPAY_KEY_ID and settings.RAZORPAY_KEY_SECRET)
        if order.payment_mode == "razorpay_test_keys" and has_razorpay_keys:
            payload = f"{data['razorpay_order_id']}|{data['razorpay_payment_id']}".encode()
            expected_sig = hmac.new(
                settings.RAZORPAY_KEY_SECRET.encode(),
                payload,
                hashlib.sha256,
            ).hexdigest()
            if not hmac.compare_digest(expected_sig, data.get("razorpay_signature", "")):
                return Response(
                    {"detail": "Invalid Razorpay payment signature."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
        elif order.payment_mode != "simulated_test_mode" or not settings.DEBUG:
            return Response({"detail": "Payment verification is unavailable."}, status=status.HTTP_400_BAD_REQUEST)

        if order.status in ("paid", "processing", "shipped", "delivered"):
            return Response({"order": OrderSerializer(order).data})
        if order.status != "pending":
            return Response({"detail": "This order is no longer payable."}, status=status.HTTP_400_BAD_REQUEST)

        items = list(order.items.select_related("variant"))
        locked_variants = {v.pk: v for v in ProductVariant.objects.select_for_update().filter(pk__in=[item.variant_id for item in items])}
        if any(item.variant_id not in locked_variants or locked_variants[item.variant_id].stock_qty < item.quantity for item in items):
            return Response({"detail": "Stock changed. Contact the concierge for assistance."}, status=status.HTTP_409_CONFLICT)

        for item in items:
            if item.variant:
                ProductVariant.objects.filter(pk=item.variant.pk, stock_qty__gte=item.quantity).update(
                    stock_qty=F("stock_qty") - item.quantity
                )

        order.razorpay_payment_id = data["razorpay_payment_id"]
        order.razorpay_signature = data.get("razorpay_signature", "simulated_test_verified")
        order.status = "paid"
        order.save(
            update_fields=[
                "razorpay_payment_id",
                "razorpay_signature",
                "status",
                "updated_at",
            ]
        )

        return Response({"order": OrderSerializer(order).data}, status=status.HTTP_200_OK)


class MyOrdersView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = OrderSerializer

    def get_queryset(self):
        return (
            Order.objects.filter(user=self.request.user)
            .prefetch_related("items")
            .order_by("-created_at")
        )


class InquiryCreateView(generics.CreateAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = InquirySerializer
    queryset = Inquiry.objects.all()


class AdminOrderListView(generics.ListAPIView):
    permission_classes = [permissions.IsAdminUser]
    serializer_class = OrderSerializer
    queryset = Order.objects.prefetch_related("items").order_by("-created_at")


class AdminOrderUpdateView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def patch(self, request, pk: int):
        order = generics.get_object_or_404(Order, pk=pk)
        new_status = request.data.get("status")
        valid_statuses = {choice[0] for choice in Order.STATUS_CHOICES}
        if new_status not in valid_statuses:
            return Response(
                {"detail": "Invalid order status."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        order.status = new_status
        order.save(update_fields=["status", "updated_at"])
        return Response(OrderSerializer(order).data)


class AdminInquiryListView(generics.ListAPIView):
    permission_classes = [permissions.IsAdminUser]
    serializer_class = InquirySerializer
    queryset = Inquiry.objects.order_by("-created_at")


class AdminInquiryUpdateView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def patch(self, request, pk: int):
        inquiry = generics.get_object_or_404(Inquiry, pk=pk)
        new_status = request.data.get("status")
        valid_statuses = {choice[0] for choice in Inquiry.STATUS_CHOICES}
        if new_status not in valid_statuses:
            return Response(
                {"detail": "Invalid inquiry status."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        inquiry.status = new_status
        inquiry.save(update_fields=["status"])
        return Response(InquirySerializer(inquiry).data)


class AdminAnalyticsView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        paid_revenue = (
            Order.objects.filter(status__in=["paid", "processing", "shipped", "delivered"])
            .aggregate(total=Sum("total_inr"))
            .get("total")
            or 0
        )
        total_orders = Order.objects.count()
        pending_orders = Order.objects.filter(status="pending").count()
        active_products = Product.objects.filter(is_active=True).count()
        low_stock_variants = ProductVariant.objects.filter(stock_qty__lte=8).count()
        open_inquiries = Inquiry.objects.filter(status="new").count()

        return Response(
            {
                "paid_revenue_inr": paid_revenue,
                "total_orders": total_orders,
                "pending_orders": pending_orders,
                "active_products": active_products,
                "low_stock_variants": low_stock_variants,
                "open_inquiries": open_inquiries,
            }
        )

