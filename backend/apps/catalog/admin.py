from django.contrib import admin
from .models import Collection, Product, ProductVariant, ScentNote, WishlistItem

admin.site.register(Collection)
admin.site.register(Product)
admin.site.register(ProductVariant)
admin.site.register(ScentNote)
admin.site.register(WishlistItem)

