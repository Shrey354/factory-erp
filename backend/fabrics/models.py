from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator

# Create your models here.
class FabricType(models.Model):
    name = models.CharField(
        max_length = 150,
        unique = True,
    )
    description = models.TextField(
        blank = True,
    )
    def __str__(self):
        return self.name
class Fabric(models.Model):
    code = models.CharField(
        max_length = 100,
        unique = True,
    )
    name = models.CharField(
        max_length = 200,
    )
    fabric_type = models.ForeignKey(
        FabricType,
        on_delete = models.PROTECT,
        related_name= "fabrics",
    )
    composition = models.CharField(
        max_length = 255,
        blank = True,
    )
    gsm = models.DecimalField(
        max_digits=8,
        decimal_places= 2,
        null = True,
        blank = True,
    )
    width = models.DecimalField(
        max_digits= 8,
        decimal_places = 2,
        null = True,
        blank = True,
    )
    color = models.CharField(
        max_length= 100,
        blank = True,
    )
    supplier = models.ForeignKey(
        "suppliers.Supplier",
        on_delete= models.PROTECT,
        related_name= "fabrics",
        null = True,
        blank= True,
    )
    supplier_code = models.CharField(
        max_length = 100,
        blank = True,
    )
    unit = models.CharField(
        max_length = 30,
        default = "meter",
    )
    cost_per_unit = models.DecimalField(
        max_digits= 12,
        decimal_places = 2,
        default = 0,
    )
    current_stock = models.DecimalField(
        max_digits= 12,
        decimal_places= 3,
        default= 0,
    )
    minimum_stock = models.DecimalField(
        max_digits= 12,
        decimal_places = 2,
        default = 0,
    )
    lot_number = models.CharField(
        max_length = 100,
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
    updated_at = models.DateTimeField(
        auto_now = True,
    )
class FabricStockTransaction(models.Model):

    TRANSACTION_TYPES = [
        ("PURCHASE", "Purchase"),
        ("PRODUCTION_ISSUE", "Production Issue"),
        ("PRODUCTION_RETURN", "Production Return"),
        ("PRODUCTION_CONSUMPTION", "Production Consumption"),
        ("WASTE", "Fabric Waste"),
        ("ADJUSTMENT_IN", "Stock Adjustment In"),
        ("ADJUSTMENT_OUT", "Stock Adjustment Out"),
    ]

    fabric = models.ForeignKey(
        Fabric,
        on_delete=models.PROTECT,
        related_name="stock_transactions",
    )
    production_material_plan = models.ForeignKey(
        "production.ProductionMaterialPlan",
        on_delete=models.PROTECT,
        related_name="stock_transactions",
        null=True,
        blank=True,
    )

    transaction_type = models.CharField(
        max_length=30,
        choices=TRANSACTION_TYPES,
    )

    quantity = models.DecimalField(
        max_digits=12,
        decimal_places=3,
    )

    reference = models.CharField(
        max_length=100,
        blank=True,
    )

    notes = models.TextField(blank=True)

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    def __str__(self):
        return (
            f"{self.fabric.code} - "
            f"{self.transaction_type} - "
            f"{self.quantity}"
        )

    class Meta:
        ordering = ["-created_at"]
class ProductFabricRequirement(models.Model):
    product = models.ForeignKey(
        "products.Product",
        on_delete=models.CASCADE,
        related_name="fabric_requirements",
    )
    fabric = models.ForeignKey(
        "fabrics.Fabric",
        on_delete=models.PROTECT,
        related_name="product_requirements",
    )
    quantity_per_unit = models.DecimalField(
        max_digits=12,
        decimal_places=3,
        validators=[MinValueValidator(0.001)],
        help_text="Fabric quantity required to manufacture one product.",
    )
    wastage_percentage = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=0,
        validators=[MinValueValidator(0)],
        help_text="Expected fabric wastage percentage.",
    )
    notes = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["product", "fabric"],
                name="unique_product_fabric_requirement",
            )
        ]

    def __str__(self):
        return f"{self.product.name} - {self.fabric.name}"