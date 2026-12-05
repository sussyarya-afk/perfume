from django.urls import path

from .views import (
    AdminProductDetailView,
    AdminProductListCreateView,
    AdminVariantUpdateView,
    CollectionListView,
    ProductDetailView,
    ProductListView,
    WishlistView,
)

urlpatterns = [
    path("collections/", CollectionListView.as_view(), name="collection-list"),
    path("products/", ProductListView.as_view(), name="product-list"),
    path("products/<slug:slug>/", ProductDetailView.as_view(), name="product-detail"),
    path("wishlist/", WishlistView.as_view(), name="wishlist"),
    path("admin/products/", AdminProductListCreateView.as_view(), name="admin-product-list"),
    path("admin/products/<int:pk>/", AdminProductDetailView.as_view(), name="admin-product-detail"),
    path("admin/variants/<int:pk>/", AdminVariantUpdateView.as_view(), name="admin-variant-update"),
]

