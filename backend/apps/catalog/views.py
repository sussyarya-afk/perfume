from django.db.models import Min, Q
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Collection, Product, ProductVariant, WishlistItem
from .serializers import (
    AdminProductCreateSerializer,
    CollectionSerializer,
    ProductSerializer,
    ProductVariantSerializer,
    WishlistItemSerializer,
)


class CollectionListView(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = CollectionSerializer
    queryset = Collection.objects.all()


class ProductListView(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = ProductSerializer

    def get_queryset(self):
        qs = (
            Product.objects.filter(is_active=True)
            .select_related("collection")
            .prefetch_related("variants", "notes")
        )
        q = self.request.query_params.get("q", "").strip()
        collection = self.request.query_params.get("collection", "").strip()
        category = self.request.query_params.get("category", "").strip()
        featured = self.request.query_params.get("featured", "").strip().lower()
        note = self.request.query_params.get("note", "").strip()
        sort = self.request.query_params.get("sort", "").strip()

        if q:
            qs = qs.filter(
                Q(name__icontains=q)
                | Q(subtitle__icontains=q)
                | Q(olfactory_family__icontains=q)
                | Q(description__icontains=q)
                | Q(notes__name__icontains=q)
            ).distinct()
        if collection and collection != "all":
            qs = qs.filter(collection__slug=collection)
        if category and category != "all":
            qs = qs.filter(category=category)
        if featured in ("true", "1", "yes"):
            qs = qs.filter(is_featured=True)
        if note:
            qs = qs.filter(notes__name__icontains=note).distinct()

        if sort == "price_asc":
            qs = qs.annotate(min_p=Min("variants__price_inr")).order_by("min_p")
        elif sort == "price_desc":
            qs = qs.annotate(min_p=Min("variants__price_inr")).order_by("-min_p")
        elif sort == "newest":
            qs = qs.order_by("-created_at")

        return qs


class ProductDetailView(generics.RetrieveAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = ProductSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return (
            Product.objects.filter(is_active=True)
            .select_related("collection")
            .prefetch_related("variants", "notes")
        )


class WishlistView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        items = (
            WishlistItem.objects.filter(user=request.user)
            .select_related("product__collection")
            .prefetch_related("product__variants", "product__notes")
        )
        return Response(WishlistItemSerializer(items, many=True).data)

    def post(self, request):
        serializer = WishlistItemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        product = serializer.validated_data["product"]
        item, created = WishlistItem.objects.get_or_create(
            user=request.user, product=product
        )
        return Response(
            WishlistItemSerializer(item).data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )

    def delete(self, request):
        product_id = request.query_params.get("product_id") or request.data.get("product_id")
        if not product_id:
            return Response(
                {"detail": "product_id is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        WishlistItem.objects.filter(user=request.user, product_id=product_id).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class AdminProductListCreateView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        products = (
            Product.objects.all()
            .select_related("collection")
            .prefetch_related("variants", "notes")
        )
        return Response(ProductSerializer(products, many=True).data)

    def post(self, request):
        serializer = AdminProductCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        product = serializer.save()
        return Response(ProductSerializer(product).data, status=status.HTTP_201_CREATED)


class AdminProductDetailView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def patch(self, request, pk: int):
        product = generics.get_object_or_404(Product, pk=pk)
        for field in (
            "name",
            "subtitle",
            "is_featured",
            "is_active",
            "concentration",
            "description",
            "longevity_hours",
            "sillage",
        ):
            if field in request.data:
                setattr(product, field, request.data[field])
        product.save()
        return Response(ProductSerializer(product).data)

    def delete(self, request, pk: int):
        product = generics.get_object_or_404(Product, pk=pk)
        product.is_active = False
        product.save(update_fields=["is_active"])
        return Response(status=status.HTTP_204_NO_CONTENT)


class AdminVariantUpdateView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def patch(self, request, pk: int):
        variant = generics.get_object_or_404(ProductVariant, pk=pk)
        serializer = ProductVariantSerializer(variant, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

