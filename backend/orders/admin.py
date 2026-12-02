from django.contrib import admin

from .models import Order, OrderItem


class OrderItemInline(admin.TabularInline):

    model = OrderItem

    extra = 1

    readonly_fields = [
        "subtotal",
    ]


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):

    list_display = [
        "order_number",
        "customer",
        "order_date",
        "total_amount",
        "status",
    ]

    list_filter = [
        "status",
        "order_date",
    ]

    search_fields = [
        "order_number",
        "customer__name",
        "items__product__name",
    ]

    readonly_fields = [
        "order_date",
        "total_amount",
    ]

    inlines = [
        OrderItemInline,
    ]


@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):

    list_display = [
        "order",
        "product",
        "quantity",
        "unit_price",
        "subtotal",
    ]
    readonly_fields = ["subtotal"]

    search_fields = [
        "order__order_number",
        "product__name",
    ]