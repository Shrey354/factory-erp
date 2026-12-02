from django.contrib import admin

from .models import ProductionOrder
from .models import ProductionMaterialPlan

@admin.register(ProductionMaterialPlan)
class ProductionMaterialPlanAdmin(admin.ModelAdmin):
    list_display = (
        "production_order",
        "fabric",
        "planned_quantity",
        "issued_quantity",
        "returned_quantity",
        "consumed_quantity",
        "wasted_quantity",
    )

    list_filter = ("fabric",)
    search_fields = (
        "production_order__production_number",
        "fabric__name",
        "fabric__code",
    )

@admin.register(ProductionOrder)
class ProductionOrderAdmin(admin.ModelAdmin):

    list_display = [
        "production_number",
        "customer",
        "product",
        "quantity",
        "completed_quantity",
        "current_stage",
        "due_date",
        "progress_percentage",
        "days_late",
    ]

    list_filter = [
        "current_stage",
        "due_date",
    ]

    search_fields = [
        "production_number",
        "customer__name",
        "product__name",
    ]

    readonly_fields = [
        "production_date",
        "created_at",
    ]