from django.db import models

# Create your models here.
class Customer(models.Model):
    class CustomerType(models.TextChoices):
        RETAIL = "RETAIL", "Retail"
        WHOLESALE = "WHOLESALE","Wholesale"
        OTHER = "OTHER","Other"
    code = models.CharField(
        max_length = 50,
        unique = True,
    )
    name = models.CharField(
        max_length = 200,
    )
    company = models.CharField(
        max_length= 200,
        blank = True,
    )
    phone = models.CharField(
        max_length= 200,
        blank = True,
    )
    email = models.CharField(
        max_length=254,
        blank = True,
    )
    address = models.TextField(
        blank = True,
    )
    pan_vat = models.CharField(
        max_length = 100,
        blank = True,
    )
    customer_type = models.CharField(
        max_length= 30,
        choices = CustomerType.choices,
        default = CustomerType.RETAIL
    )
    payment_terms = models.CharField(
        max_length= 200,
        blank = True,
    )
    notes = models.TextField(
        blank = True,
    )
    is_active = models.BooleanField(
        default = True,
    )
    created_at = models.DateTimeField(
        auto_now_add = True,
    )
    def __str__(self):
        return f"{self.code} - {self.name}"