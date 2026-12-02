from django.contrib import admin

from .models import Customer


@admin.register(Customer)
class CustomerAdmin(admin.ModelAdmin):

    list_display = (
        "code",
        "name",
        "company",
        "phone",
        "customer_type",
        "is_active",
    )

    search_fields = (
        "code",
        "name",
        "company",
        "phone",
        "email",
        "pan_vat",
    )

    list_filter = (
        "customer_type",
        "is_active",
    )