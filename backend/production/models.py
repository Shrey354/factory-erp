from django.db import models
from django.utils import timezone
from django.core.validators import MinValueValidator, MaxValueValidator
# Create your models here.
class ProductionOrder(models.Model):
    STATUS_CHOICES = [
        ("PENDING","Pending"),
        ("IN_PROGRESS","In Progress"),
        ("LATE","Late"),
        ("COMPLETED","Completed"),
        ("CANCELLED","Cancelled"),
    ]
    STAGE_CHOICES = [
        ("PRODUCTION", "Production"),
        ("CUTTING", "Cutting"),
        ("STITCHING", "Stitching"),
        ("WASHING", "Washing"),
        ("QC", "Quality Control"),
        ("PACKING", "Packing"),
        ("DISPATCH", "Dispatch"),
    ]
    production_number = models.CharField(
        max_length = 50,
        unique = True,
    )
    product = models.ForeignKey(
        "products.Product",
        on_delete = models.PROTECT,
        related_name= "production_orders",
    )
    customer = models.ForeignKey(
        "customers.Customer",
        on_delete = models.PROTECT,
        related_name ="production_orders"
    )
    quantity = models.PositiveIntegerField(
        default = 0,
    )
    completed_quantity = models.PositiveBigIntegerField(
        default = 0
    )
    current_stage = models.CharField(
        max_length= 20,
        choices = STAGE_CHOICES,
        default = "PRODUCTION",
    )
    description = models.CharField(
        max_length = 50,
    )
    production_date = models.DateField(
        auto_now_add = True,
    )
    due_date = models.DateTimeField(
        null = True,
        blank= True,
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="PENDING",
    )
    def __str__(self):
        return self.production_number
    
    @property
    def pending_quantity(self):
        return max(
            self.quantity - self.completed_quantity,
            0,
        )
    @property
    def progress_percentage(self):
        quantity = int(self.quantity or 0)
        completed = int(self.completed_quantity or 0)

        if quantity <= 0:
            return 0

        return round((completed / quantity) * 100)
    @property
    def days_late(self):
        if not self.due_date:
            return 0

        if self.status == "COMPLETED":
            return 0

        today = timezone.localdate()
        due_date = self.due_date.date()

        if today > due_date:
            return (today - due_date).days

        return 0

class ProductionMaterialPlan(models.Model):
    production_order = models.ForeignKey(
        ProductionOrder,
        on_delete=models.CASCADE,
        related_name="material_plans",
    )

    fabric = models.ForeignKey(
        "fabrics.Fabric",
        on_delete=models.PROTECT,
        related_name="production_material_plans",
    )

    # Snapshot of the product's fabric requirement
    quantity_per_unit = models.DecimalField(
        max_digits=12,
        decimal_places=3,
        validators=[MinValueValidator(0.001)],
    )

    wastage_percentage = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=0,
        validators=[
            MinValueValidator(0),
            MaxValueValidator(100),
        ],
    )

    # Total fabric required, including expected wastage
    planned_quantity = models.DecimalField(
        max_digits=14,
        decimal_places=3,
        default=0,
    )

    # Actual material movement tracking
    issued_quantity = models.DecimalField(
        max_digits=14,
        decimal_places=3,
        default=0,
    )

    returned_quantity = models.DecimalField(
        max_digits=14,
        decimal_places=3,
        default=0,
    )

    consumed_quantity = models.DecimalField(
        max_digits=14,
        decimal_places=3,
        default=0,
    )

    wasted_quantity = models.DecimalField(
        max_digits=14,
        decimal_places=3,
        default=0,
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["production_order", "fabric"],
                name="unique_production_order_fabric",
            )
        ]
        ordering = ["fabric__name"]

    def __str__(self):
        return (
            f"{self.production_order.production_number} - "
            f"{self.fabric.name}"
        )
