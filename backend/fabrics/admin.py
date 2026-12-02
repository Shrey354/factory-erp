from django.contrib import admin
from .models import Fabric, FabricType
from .models import ProductFabricRequirement

@admin.register(ProductFabricRequirement)
class ProductFabricRequirementAdmin(admin.ModelAdmin):
    list_display = (
        "product",
        "fabric",
        "quantity_per_unit",
        "wastage_percentage",
        "is_active",
    )

    list_filter = ("is_active", "fabric__fabric_type")

    search_fields = (
        "product__name",
        "product__sku",
        "fabric__name",
        "fabric__code",
    )

@admin.register(FabricType)
class FabricTypeAdmin(admin.ModelAdmin):
    list_display =(
        "name",
    )
    search_fields = (
        "name",
    )
@admin.register(Fabric)
class FabricAdmin(admin.ModelAdmin):
    list_display = (
        "code",
        "name",
        "fabric_type",
        "composition",
        "gsm",
        "width",
        "supplier",
        "color",
        "cost_per_unit",
        "is_active",

    )
    search_fields = (
        "code",
        "name",
        "supplier__company_name",
        "color",
        "lot_number",
    )
    list_filter = (
        "fabric_type",
        "supplier",
        "is_active",
    )