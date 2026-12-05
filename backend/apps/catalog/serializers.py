from rest_framework import serializers

from .models import Collection, Product, ProductVariant, ScentNote, WishlistItem


class CollectionSerializer(serializers.ModelSerializer):
    product_count = serializers.IntegerField(source="products.count", read_only=True)

    class Meta:
        model = Collection
        fields = ("id", "slug", "name", "tagline", "description", "sort_order", "product_count")


class ScentNoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = ScentNote
        fields = ("id", "layer", "name", "origin", "intensity")


class ProductVariantSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductVariant
        fields = (
            "id",
            "volume_ml",
            "volume_label",
            "format_type",
            "price_inr",
            "stock_qty",
            "sku",
        )


class ProductSerializer(serializers.ModelSerializer):
    collection_slug = serializers.CharField(source="collection.slug", read_only=True)
    collection_name = serializers.CharField(source="collection.name", read_only=True)
    variants = ProductVariantSerializer(many=True, read_only=True)
    notes = ScentNoteSerializer(many=True, read_only=True)
    min_price_inr = serializers.SerializerMethodField()
    total_stock = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = (
            "id",
            "slug",
            "name",
            "subtitle",
            "collection",
            "collection_slug",
            "collection_name",
            "category",
            "concentration",
            "olfactory_family",
            "description",
            "editorial_story",
            "longevity_hours",
            "sillage",
            "batch_code",
            "is_featured",
            "is_active",
            "image_url",
            "liquid_color",
            "cap_finish",
            "bottle_style",
            "min_price_inr",
            "total_stock",
            "variants",
            "notes",
            "created_at",
        )

    def get_min_price_inr(self, obj: Product) -> int:
        variants = list(obj.variants.all())
        return min((v.price_inr for v in variants), default=0)

    def get_total_stock(self, obj: Product) -> int:
        return sum(v.stock_qty for v in obj.variants.all())


class AdminProductCreateSerializer(serializers.ModelSerializer):
    default_volume_ml = serializers.IntegerField(write_only=True, default=50)
    default_volume_label = serializers.CharField(write_only=True, default="50ml Spray")
    default_format_type = serializers.CharField(write_only=True, default="Eau de Parfum")
    default_price_inr = serializers.IntegerField(write_only=True, min_value=1)
    default_stock_qty = serializers.IntegerField(write_only=True, min_value=0, default=20)
    default_sku = serializers.CharField(write_only=True)

    class Meta:
        model = Product
        fields = (
            "slug",
            "name",
            "subtitle",
            "collection",
            "category",
            "concentration",
            "olfactory_family",
            "description",
            "editorial_story",
            "longevity_hours",
            "sillage",
            "batch_code",
            "is_featured",
            "is_active",
            "image_url",
            "liquid_color",
            "cap_finish",
            "bottle_style",
            "default_volume_ml",
            "default_volume_label",
            "default_format_type",
            "default_price_inr",
            "default_stock_qty",
            "default_sku",
        )

    def create(self, validated_data):
        variant_data = {
            "volume_ml": validated_data.pop("default_volume_ml"),
            "volume_label": validated_data.pop("default_volume_label"),
            "format_type": validated_data.pop("default_format_type"),
            "price_inr": validated_data.pop("default_price_inr"),
            "stock_qty": validated_data.pop("default_stock_qty"),
            "sku": validated_data.pop("default_sku"),
        }
        product = Product.objects.create(**validated_data)
        ProductVariant.objects.create(product=product, **variant_data)
        return product


class WishlistItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)
    product_id = serializers.PrimaryKeyRelatedField(
        queryset=Product.objects.filter(is_active=True),
        source="product",
        write_only=True,
    )

    class Meta:
        model = WishlistItem
        fields = ("id", "product", "product_id", "created_at")

