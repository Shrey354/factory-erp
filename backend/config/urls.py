"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""

from django.contrib import admin

from django.urls import include, path

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)


urlpatterns = [

    path(
        "admin/",
        admin.site.urls,
    ),

    # Authentication
    path(
        "api/auth/login/",
        TokenObtainPairView.as_view(),
        name="login",
    ),

    path(
        "api/auth/refresh/",
        TokenRefreshView.as_view(),
        name="token-refresh",
    ),

    # ERP APIs
    path(
        "api/accounts/",
        include("accounts.urls"),
    ),

    path(
        "api/products/",
        include("products.urls"),
    ),

    path(
        "api/fabrics/",
        include("fabrics.urls"),
    ),

    path(
        "api/suppliers/",
        include("suppliers.urls"),
    ),

    path(
        "api/customers/",
        include("customers.urls"),
    ),

    path(
        "api/production/",
        include("production.urls"),
    ),
    path(
        "api/orders/",
        include("orders.urls"),
    ),
    path(
        "api/dashboard/",
        include(
            "dashboard.urls"),
    ),
    path("api/inventory/", include("inventory.urls")),


]