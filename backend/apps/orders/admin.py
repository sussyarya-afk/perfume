from django.contrib import admin
from .models import Inquiry, Order, OrderItem

admin.site.register(Order)
admin.site.register(OrderItem)
admin.site.register(Inquiry)

