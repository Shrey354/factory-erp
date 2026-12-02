from django.shortcuts import render
from rest_framework.viewsets import ModelViewSet
from .models import Supplier
from .serializers import SupplierSerializer
# Create your views here.
class SupplierViewSet(ModelViewSet):
    queryset = Supplier.objects.all()
    serializer_class = SupplierSerializer
    search_fields = [
        "code",
        "company_name",
        "contact_person",
        "phone",
        "email",
        "pan_vat",
    ]
    filterset_fields = [
        "supplier_type",
        "is_active",
    ]
    ordering_fields = [
        "company_name",
        "created_at",
    ]
