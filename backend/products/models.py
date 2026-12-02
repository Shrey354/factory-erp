from django.db import models

# Create your models here.
class Brand(models.Model):
    name = models.CharField(
        max_length= 150,
        unique = True,
    )
    description = models.TextField(
        blank = True,
    )
    is_active = models.BooleanField(
        default = True,
    )
    created_at = models.DateTimeField(
        auto_now_add = True,
    )
    updated_at = models.DateTimeField(
        auto_now = True,
    )
    def __str__(self):
        return self.name
class Category(models.Model):
    name = models.CharField(
        max_length = 150,
        unique= True
    )
    description = models.TextField(
        blank= True,
    )
    is_active = models.BooleanField(
        default = True,
    )
    created_at = models.DateTimeField(
        auto_now_add = True,
    )
    updated_at = models.DateTimeField(
        auto_now = True,
    )
    def __str__(self):
        return self.name
class Product(models.Model):
    class Gender(models.TextChoices):
        MEN = "MEN","Men"
        WOMEN = "WOMEN","Women"
        UNISEX = "UNISEX","Unisex"
        KIDS = "KIDS","Kids"
    sku = models.CharField(
        max_length = 100,
        unique = True,
    )
    name = models.CharField(
        max_length = 200,
    )
    brand = models.ForeignKey(
        Brand,
        on_delete = models.PROTECT,
        related_name = "products",
    )
    category = models.ForeignKey(
        Category,
        on_delete= models.PROTECT,
        related_name = "products",
    )
    gender = models.CharField(
        max_length = 20,
        choices = Gender.choices,
        default = Gender.MEN,
    )
    description = models.TextField(
        blank = True,
    )
    cost_price = models.DecimalField(
        max_digits = 12,
        decimal_places = 2,
        default = 0,
    )
    selling_price = models.DecimalField(
        max_digits = 12,
        decimal_places=2,
        default = 0,
    )
    wholesale_price = models.DecimalField(
        max_digits = 12,
        decimal_places =2,
        default =0,
    )
    minimum_stock = models.PositiveIntegerField(
        default= 0,
    )
    opening_stock = models.PositiveIntegerField(
        default=0,
    )
    is_active = models.BooleanField(
        default = True,
    )
    created_at = models.DateTimeField(
        auto_now_add = True,
    )
    updated_at= models.DateTimeField(
        auto_now = True,
    )
    def __str__(self):
        return f"{self.sku} - {self.name}"
class ProductVariant(models.Model):
    product = models.ForeignKey(
        Product,
        on_delete = models.CASCADE,
        related_name = "variants",
    )
    sku = models.CharField(
        max_length = 100,
        unique = True,
    )
    size = models.CharField(
        max_length = 50,
    )
    color = models.CharField(
        max_length = 100,
    )
    quantity = models.PositiveIntegerField(
        default = 0,
    )
    additional_price = models.DecimalField(
        max_digits= 12,
        decimal_places = 2,
        default= 0,
    )
    is_active = models.BooleanField(
        default = True,
    )
    created_at = models.DateTimeField(
        auto_now_add= True,
    )
    updated_at = models.DateTimeField(
        auto_now = True,
    )
    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields = [
                    "product",
                    "size",
                    "color",
                ],
                name = "unique_product_size_color",
            )
        ]
    def __str__(self):
        return f"{self.sku} - {self.size} - {self.color}"