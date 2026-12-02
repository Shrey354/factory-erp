from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    class Role(models.TextChoices):
        ADMIN = "ADMIN", "Administrator"
        OWNER = "OWNER", "Owner"
        MANAGER = "MANAGER", "Manager"
        SALES = "SALES","Sales"
        PURCHASE = "PURCHASE", "Purchase"
        WAREHOUSE = "WAREHOUSE", "Warehouse"
        PRODUCTION = "PRODUCTION", "Production"
        QC = "QC", "Quality Control"
        ACCOUNTANT = "ACCOUNTANT", "Accountant"

    role = models.CharField(
        max_length= 30,
        choices = Role.choices,
        default = Role.MANAGER,
    )

    phone = models.CharField(
        max_length = 20,
        blank = True,
    )
    is_active_employee = models.BooleanField(
        default = True,
    )
    def __str__(self):
        return self.username

