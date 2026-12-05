from django.urls import path

from .views import (
    AdminAnalyticsView,
    AdminInquiryListView,
    AdminInquiryUpdateView,
    AdminOrderListView,
    AdminOrderUpdateView,
    CheckoutView,
    InquiryCreateView,
    MyOrdersView,
    VerifyPaymentView,
)

urlpatterns = [
    path("orders/checkout/", CheckoutView.as_view(), name="orders-checkout"),
    path("orders/verify-payment/", VerifyPaymentView.as_view(), name="orders-verify-payment"),
    path("orders/my/", MyOrdersView.as_view(), name="orders-my"),
    path("inquiries/", InquiryCreateView.as_view(), name="inquiries-create"),
    path("admin/orders/", AdminOrderListView.as_view(), name="admin-orders-list"),
    path("admin/orders/<int:pk>/", AdminOrderUpdateView.as_view(), name="admin-orders-update"),
    path("admin/inquiries/", AdminInquiryListView.as_view(), name="admin-inquiries-list"),
    path("admin/inquiries/<int:pk>/", AdminInquiryUpdateView.as_view(), name="admin-inquiries-update"),
    path("admin/analytics/", AdminAnalyticsView.as_view(), name="admin-analytics"),
]

