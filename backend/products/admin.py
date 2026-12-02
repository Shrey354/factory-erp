from django.contrib import admin

# Register your models here.
from .models import(
    Brand,
    Category,
    Product,
    ProductVariant,
)
@admin.register(Brand)
class BrandAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "is_active",
        "created_at",
    )
    search_fields = (
        "name",
    )
@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "is_active",
    )
    search_fields = (
        "name",
    )
@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = (
        "sku",
        "name",
        "brand",
        "category",
        "selling_price",
        "minimum_stock",
        "total_stock",
        "stock_alert",
        "is_active",
    )
    search_fields = (
        "sku",
        "name",
        "brand_name",
    )
    list_filter = (
        "brand",
        "category",
        "gender",
        "is_active",
    )
    @admin.display(description="Total Stock")
    def total_stock(self, obj):
        return sum(
            obj.variants.filter(is_active=True)
            .values_list("quantity", flat=True)
        )

    @admin.display(description="Stock Alert")
    def stock_alert(self, obj):
        total = self.total_stock(obj)

        if total == 0:
            return "Out of Stock"

        if total <= obj.minimum_stock:
            return "Low Stock"

        return "In Stock"
@admin.register(ProductVariant)
class ProductVariantAdmin(admin.ModelAdmin):
    list_display = (
        "sku",
        "product",
        "size",
        "color",
        "is_active",
    )
    search_fields = (
        "sku",
        "product_name",
        "product_brand_name",
    )