from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User


#admin.site.register(User, UserAdmin)
@admin.register(User)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        (
            "Factory ERP",
            {
                "fields":(
                    "role",
                    "phone",
                    "is_active_employee",
                )
            },
        ),
    )
    list_display = (
        "username",
        "email",
        "first_name",
        "last_name",
        "role",
        "is_active",
        "is_active_employee",
    )
    list_filter = (
        "role",
        "is_active",
        "is_active_employee",
    )