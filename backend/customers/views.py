from django.shortcuts import render

# Create your views here.
from rest_framework.viewsets import ModelViewSet

from .models import Customer
from .serializers import CustomerSerializer


class CustomerViewSet(ModelViewSet):

    queryset = Customer.objects.all()

    serializer_class = CustomerSerializer

    search_fields = [
        "code",
        "name",
        "company",
        "phone",
        "email",
        "pan_vat",
    ]

    filterset_fields = [
        "customer_type",
        "is_active",
    ]

    ordering_fields = [
        "name",
        "created_at",
    ]