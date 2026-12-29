from django.contrib import admin
from .models import Customers, Suppliers, Staff, Products, Ingredients, Recipe, Orders, OrderItems, Payments, PurchaseOrders

admin.site.register(Customers)
admin.site.register(Suppliers)
admin.site.register(Staff)
admin.site.register(Products)
admin.site.register(Ingredients)
admin.site.register(Recipe)
admin.site.register(Orders)
admin.site.register(OrderItems)
admin.site.register(Payments)
admin.site.register(PurchaseOrders)

# Register your models here.
