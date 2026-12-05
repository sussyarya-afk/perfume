from secrets import token_urlsafe

from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from apps.catalog.models import ProductVariant

User = get_user_model()


class NextoraApiSmokeTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_nextora", catalog_only=True)
        cls.admin_password = token_urlsafe()
        User.objects.create_superuser(
            username="atelier@nextoraparfums.local",
            email="atelier@nextoraparfums.local",
            password=cls.admin_password,
        )

    def setUp(self):
        self.client = APIClient()

    def test_health_and_catalog(self):
        health = self.client.get("/api/health/")
        self.assertEqual(health.status_code, 200)
        self.assertEqual(health.json()["status"], "ok")

        products = self.client.get("/api/products/")
        self.assertEqual(products.status_code, 200)
        self.assertEqual(len(products.json()), 8)

    @override_settings(DEBUG=True, RAZORPAY_KEY_ID="", RAZORPAY_KEY_SECRET="")
    def test_checkout_verify_and_stock_deduction(self):
        variant = ProductVariant.objects.first()
        initial_stock = variant.stock_qty

        checkout = self.client.post(
            "/api/orders/checkout/",
            {
                "customer_name": "Test Patron",
                "email": "patron@example.com",
                "phone": "+919000000000",
                "shipping_address": "Nachiya Street",
                "city": "Thondi",
                "state": "Tamil Nadu",
                "pincode": "623409",
                "payment_method": "razorpay",
                "items": [{"variant_id": variant.id, "quantity": 2}],
            },
            format="json",
        )
        self.assertEqual(checkout.status_code, 201)
        data = checkout.json()

        verify = self.client.post(
            "/api/orders/verify-payment/",
            {
                "order_number": data["order"]["order_number"],
                "razorpay_order_id": data["razorpay"]["order_id"],
                "razorpay_payment_id": "pay_test_smoke_1",
                "razorpay_signature": "simulated_test_signature",
            },
            format="json",
        )
        self.assertEqual(verify.status_code, 200)
        self.assertEqual(verify.json()["order"]["status"], "paid")

        variant.refresh_from_db()
        self.assertEqual(variant.stock_qty, initial_stock - 2)

    def test_admin_analytics_requires_staff(self):
        unauth = self.client.get("/api/admin/analytics/")
        self.assertEqual(unauth.status_code, 401)

        login = self.client.post(
            "/api/auth/login/",
            {
                "email": "atelier@nextoraparfums.local",
                "password": self.admin_password,
            },
            format="json",
        )
        self.assertEqual(login.status_code, 200)
        token = login.json()["access"]
        auth_res = self.client.get(
            "/api/admin/analytics/",
            HTTP_AUTHORIZATION=f"Bearer {token}",
        )
        self.assertEqual(auth_res.status_code, 200)
        self.assertEqual(auth_res.json()["active_products"], 8)

