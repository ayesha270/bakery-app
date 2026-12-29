# This is an auto-generated Django model module.
# You'll have to do the following manually to clean this up:
#   * Rearrange models' order
#   * Make sure each model has one field with primary_key=True
#   * Make sure each ForeignKey and OneToOneField has `on_delete` set to the desired behavior
#   * Remove `managed = False` lines if you wish to allow Django to create, modify, and delete the table
# Feel free to rename the models, but don't rename db_table values or field names.
from django.db import models




from django.db import models


class Customers(models.Model):
    customer_id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=100)
    phone = models.CharField(max_length=15, blank=True, null=True)
    address = models.CharField(max_length=200, blank=True, null=True)

    class Meta:
        managed = True
        db_table = 'customers'

    def __str__(self):
        return self.name


class Suppliers(models.Model):
    supplier_id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=100)
    contact = models.CharField(max_length=15, blank=True, null=True)
    address = models.CharField(max_length=200, blank=True, null=True)

    class Meta:
        managed = True
        db_table = 'suppliers'

    def __str__(self):
        return self.name


class Staff(models.Model):
    staff_id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=100)
    role = models.CharField(max_length=50, blank=True, null=True)
    shift = models.CharField(max_length=20, blank=True, null=True)

    class Meta:
        managed = True
        db_table = 'staff'

    def __str__(self):
        return self.name


class Products(models.Model):
    product_id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=100)
    category = models.CharField(max_length=50, blank=True, null=True)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    shelf_life_days = models.IntegerField(blank=True, null=True)

    class Meta:
        managed = True
        db_table = 'products'

    def __str__(self):
        return self.name


class Ingredients(models.Model):
    ingredient_id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=100)
    unit = models.CharField(max_length=20, blank=True, null=True)
    current_stock = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    reorder_level = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)

    class Meta:
        managed = True
        db_table = 'ingredients'

    def __str__(self):
        return self.name


class Recipe(models.Model):
    recipe_id = models.AutoField(primary_key=True)
    product = models.ForeignKey(Products, on_delete=models.CASCADE, blank=True, null=True)
    ingredient = models.ForeignKey(Ingredients, on_delete=models.CASCADE, blank=True, null=True)
    quantity_used = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        managed = True
        db_table = 'recipe'

    def __str__(self):
        return f"{self.product} - {self.ingredient}"


class Orders(models.Model):
    order_id = models.AutoField(primary_key=True)
    customer = models.ForeignKey(Customers, on_delete=models.CASCADE, blank=True, null=True)
    staff = models.ForeignKey(Staff, on_delete=models.SET_NULL, blank=True, null=True)
    order_date = models.DateField(blank=True, null=True)
    delivery_date = models.DateField(blank=True, null=True)
    order_type = models.CharField(max_length=20, blank=True, null=True)
    status = models.CharField(max_length=20, blank=True, null=True)

    class Meta:
        managed = True
        db_table = 'orders'

    def __str__(self):
        return f"Order {self.order_id} - {self.customer}"


class OrderItems(models.Model):
    order_item_id = models.AutoField(primary_key=True)
    order = models.ForeignKey(Orders, on_delete=models.CASCADE, blank=True, null=True)
    product = models.ForeignKey(Products, on_delete=models.CASCADE, blank=True, null=True)
    quantity = models.IntegerField()
    price = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        managed = True
        db_table = 'order_items'

    def __str__(self):
        return f"{self.product} x {self.quantity}"


class Payments(models.Model):
    payment_id = models.AutoField(primary_key=True)
    order = models.ForeignKey(Orders, on_delete=models.CASCADE, blank=True, null=True)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    payment_mode = models.CharField(max_length=20, blank=True, null=True)
    payment_status = models.CharField(max_length=20, blank=True, null=True)
    payment_date = models.DateField(blank=True, null=True)

    class Meta:
        managed = True
        db_table = 'payments'

    def __str__(self):
        return f"Payment {self.payment_id} - {self.amount}"


class PurchaseOrders(models.Model):
    purchase_id = models.AutoField(primary_key=True)
    supplier = models.ForeignKey(Suppliers, on_delete=models.CASCADE, blank=True, null=True)
    ingredient = models.ForeignKey(Ingredients, on_delete=models.CASCADE, blank=True, null=True)
    quantity = models.DecimalField(max_digits=10, decimal_places=2)
    cost = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    purchase_date = models.DateField(blank=True, null=True)

    class Meta:
        managed = True
        db_table = 'purchase_orders'

    def __str__(self):
        return f"Purchase {self.purchase_id} - {self.supplier}"