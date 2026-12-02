from django.db import models

# Create your models here.
class Supplier(models.Model):
    class SupplierType(models.TextChoices):
        FABRIC = "FABRIC","Fabric"
        BUTTON = "BUTTON","Button"
        ZIPPER = "ZIPPER","Zipper"
        OTHER = "OTHER","Other"
    code = models.CharField(
        max_length= 50,
        unique = True,
    )
    company_name = models.CharField(
        max_length= 200,
    )
    contact_person = models.CharField(
        max_length = 150,
        blank = True,
    )
    phone = models.CharField(
        max_length= 30,
        blank = True,
    )
    email= models.EmailField(
        blank = True,
    )
    address = models.TextField(
        blank = True
    )
    pan_vat = models.CharField(
        max_length= 100,
        blank = True,
    )
    supplier_type = models.CharField(
        max_length = 30,
        choices = SupplierType.choices,
        default = SupplierType.OTHER,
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
        return f"{self.code} - {self.company_name}"