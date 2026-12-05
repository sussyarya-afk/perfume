from django.conf import settings
from django.db import models

from apps.catalog.models import ProductVariant


class Order(models.Model):
    STATUS_CHOICES = [
        ("pending", "Pending Payment"),
        ("paid", "Paid"),
        ("processing", "Blending & Packing"),
        ("shipped", "Dispatched"),
        ("delivered", "Delivered"),
        ("cancelled", "Cancelled"),
    ]

    PAYMENT_METHOD_CHOICES = [
        ("razorpay", "Razorpay Online (Test Mode)"),
        ("whatsapp_concierge", "WhatsApp Concierge Order"),
    ]

    order_number = models.CharField(max_length=32, unique=True)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="orders",
    )
    customer_name = models.CharField(max_length=160)
    email = models.EmailField()
    phone = models.CharField(max_length=24)
    shipping_address = models.TextField()
    city = models.CharField(max_length=120)
    state = models.CharField(max_length=120)
    pincode = models.CharField(max_length=12)
    notes = models.TextField(blank=True)

    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending")
    payment_method = models.CharField(
        max_length=30, choices=PAYMENT_METHOD_CHOICES, default="razorpay"
    )
    payment_mode = models.CharField(max_length=40, default="simulated_test")

    subtotal_inr = models.PositiveIntegerField()
    shipping_inr = models.PositiveIntegerField(default=0)
    total_inr = models.PositiveIntegerField()

    razorpay_order_id = models.CharField(max_length=120, blank=True)
    razorpay_payment_id = models.CharField(max_length=120, blank=True)
    razorpay_signature = models.CharField(max_length=256, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.order_number} ({self.status})"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    variant = models.ForeignKey(
        ProductVariant, on_delete=models.SET_NULL, null=True, related_name="order_items"
    )
    product_name = models.CharField(max_length=160)
    volume_label = models.CharField(max_length=40)
    sku = models.CharField(max_length=64)
    unit_price_inr = models.PositiveIntegerField()
    quantity = models.PositiveIntegerField(default=1)

    @property
    def line_total_inr(self) -> int:
        return self.unit_price_inr * self.quantity


class Inquiry(models.Model):
    INQUIRY_TYPE_CHOICES = [
        ("concierge", "Fragrance Concierge"),
        ("wedding_gifting", "Wedding Return Gifts"),
        ("corporate_bulk", "Corporate & Bulk Gifting"),
        ("retail", "Wholesale & Retail Inquiry"),
    ]

    STATUS_CHOICES = [
        ("new", "New"),
        ("in_review", "In Review"),
        ("responded", "Responded"),
    ]

    name = models.CharField(max_length=160)
    email = models.EmailField()
    phone = models.CharField(max_length=24, blank=True)
    inquiry_type = models.CharField(
        max_length=30, choices=INQUIRY_TYPE_CHOICES, default="concierge"
    )
    quantity_estimate = models.CharField(max_length=80, blank=True)
    message = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="new")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.name} ({self.inquiry_type})"

