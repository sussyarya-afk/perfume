from django.conf import settings
from django.db import models


class Collection(models.Model):
    slug = models.SlugField(unique=True)
    name = models.CharField(max_length=120)
    tagline = models.CharField(max_length=220, blank=True)
    description = models.TextField(blank=True)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "name"]

    def __str__(self) -> str:
        return self.name


class Product(models.Model):
    CATEGORY_CHOICES = [
        ("perfume", "Eau de Parfum / Extrait"),
        ("attar", "Concentrated Attar"),
        ("discovery", "10ml Discovery Vial"),
        ("gifting", "Celebration & Corporate Gifting"),
    ]

    BOTTLE_STYLE_CHOICES = [
        ("prism", "Architectural Faceted Flacon"),
        ("monolith", "Nocturnal Monolith Flacon"),
        ("attar", "Crystal Attar Vial"),
        ("discovery", "10ml Atelier Atomizer"),
    ]

    collection = models.ForeignKey(
        Collection, on_delete=models.PROTECT, related_name="products"
    )
    slug = models.SlugField(unique=True)
    name = models.CharField(max_length=160)
    subtitle = models.CharField(max_length=220)
    category = models.CharField(max_length=24, choices=CATEGORY_CHOICES, default="perfume")
    concentration = models.CharField(max_length=80, default="Eau de Parfum")
    olfactory_family = models.CharField(max_length=120)
    description = models.TextField()
    editorial_story = models.TextField(blank=True)
    longevity_hours = models.CharField(max_length=40, default="10–14 Hours")
    sillage = models.CharField(max_length=40, default="Pronounced")
    batch_code = models.CharField(max_length=40, default="NXT-26-01")
    is_featured = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    image_url = models.CharField(max_length=280, default="/images/products/oud-sovereign.png")
    liquid_color = models.CharField(max_length=20, default="#D99316")
    cap_finish = models.CharField(max_length=20, default="#FFB800")
    bottle_style = models.CharField(
        max_length=24, choices=BOTTLE_STYLE_CHOICES, default="prism"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-is_featured", "name"]

    def __str__(self) -> str:
        return self.name


class ProductVariant(models.Model):
    product = models.ForeignKey(
        Product, on_delete=models.CASCADE, related_name="variants"
    )
    volume_ml = models.PositiveIntegerField()
    volume_label = models.CharField(max_length=40)
    format_type = models.CharField(max_length=60)
    price_inr = models.PositiveIntegerField()
    stock_qty = models.PositiveIntegerField(default=25)
    sku = models.CharField(max_length=64, unique=True)

    class Meta:
        ordering = ["price_inr", "volume_ml"]

    def __str__(self) -> str:
        return f"{self.product.name} ({self.volume_label})"


class ScentNote(models.Model):
    LAYER_CHOICES = [
        ("top", "Top Note"),
        ("heart", "Heart Note"),
        ("base", "Base Note"),
    ]

    product = models.ForeignKey(
        Product, on_delete=models.CASCADE, related_name="notes"
    )
    layer = models.CharField(max_length=12, choices=LAYER_CHOICES)
    name = models.CharField(max_length=100)
    origin = models.CharField(max_length=120, blank=True)
    intensity = models.PositiveIntegerField(default=75)

    class Meta:
        ordering = ["layer", "-intensity", "name"]

    def __str__(self) -> str:
        return f"{self.product.name} - {self.layer}: {self.name}"


class WishlistItem(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="wishlist_items",
    )
    product = models.ForeignKey(
        Product, on_delete=models.CASCADE, related_name="wishlisted_by"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "product")
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.user.username} -> {self.product.name}"

