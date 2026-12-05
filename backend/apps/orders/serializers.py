from rest_framework import serializers

from .models import Inquiry, Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    line_total_inr = serializers.IntegerField(read_only=True)

    class Meta:
        model = OrderItem
        fields = (
            "id",
            "variant",
            "product_name",
            "volume_label",
            "sku",
            "unit_price_inr",
            "quantity",
            "line_total_inr",
        )


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = (
            "id",
            "order_number",
            "customer_name",
            "email",
            "phone",
            "shipping_address",
            "city",
            "state",
            "pincode",
            "notes",
            "status",
            "payment_method",
            "payment_mode",
            "subtotal_inr",
            "shipping_inr",
            "total_inr",
            "razorpay_order_id",
            "razorpay_payment_id",
            "items",
            "created_at",
        )


class CheckoutItemInputSerializer(serializers.Serializer):
    variant_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1, max_value=50)


class CheckoutCreateSerializer(serializers.Serializer):
    customer_name = serializers.CharField(max_length=160)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=24)
    shipping_address = serializers.CharField()
    city = serializers.CharField(max_length=120)
    state = serializers.CharField(max_length=120)
    pincode = serializers.CharField(max_length=12)
    notes = serializers.CharField(required=False, allow_blank=True, default="")
    payment_method = serializers.ChoiceField(
        choices=["razorpay", "whatsapp_concierge"], default="razorpay"
    )
    items = CheckoutItemInputSerializer(many=True, allow_empty=False)

    def validate_items(self, items):
        ids = [item["variant_id"] for item in items]
        if len(ids) != len(set(ids)):
            raise serializers.ValidationError("Combine duplicate variants into a single line item.")
        return items


class PaymentVerifySerializer(serializers.Serializer):
    order_number = serializers.CharField(max_length=32)
    razorpay_order_id = serializers.CharField(max_length=120)
    razorpay_payment_id = serializers.CharField(max_length=120)
    razorpay_signature = serializers.CharField(max_length=256, required=False, allow_blank=True)


class InquirySerializer(serializers.ModelSerializer):
    class Meta:
        model = Inquiry
        fields = (
            "id",
            "name",
            "email",
            "phone",
            "inquiry_type",
            "quantity_estimate",
            "message",
            "status",
            "created_at",
        )
        read_only_fields = ("id", "status", "created_at")

