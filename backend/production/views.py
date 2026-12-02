from django.shortcuts import render
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
# Create your views here.
from .models import ProductionOrder,ProductionMaterialPlan

from .serializers import (
    ProductionOrderSerializer,
    ProductionMaterialPlanSummarySerializer,
    ProductionMaterialPlanCreateSerializer,
)
class ProductionOrderViewSet(viewsets.ModelViewSet):
    queryset = ProductionOrder.objects.select_related(
        "customer",
        "product",
    ).prefetch_related(
        "material_plans__fabric",
    ).all()
    serializer_class = ProductionOrderSerializer

    permission_classes = [
        IsAuthenticated,
    ]
    filter_backends = [
        DjangoFilterBackend,
        SearchFilter,
        OrderingFilter,
    ]
    filterset_fields = [
        "status",
        "current_stage",
        "customer",
        "product",
    ]

    search_fields = [
        "production_number",
        "customer__name",
        "product__name",
    ]

    ordering_fields = [
        "production_date",
        "due_date",
        "created_at",
        "quantity",
        "completed_quantity",
    ]

    ordering = [
        "-created_at",
    ]
class ProductionMaterialPlanSummaryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = ProductionMaterialPlan.objects.select_related(
        "production_order",
        "fabric",
    ).all()

    serializer_class = ProductionMaterialPlanSummarySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = super().get_queryset()

        production_order_id = self.request.query_params.get(
            "production_order"
        )

        if production_order_id:
            queryset = queryset.filter(
                production_order_id=production_order_id
            )

        return queryset

class ProductionMaterialPlanViewSet(viewsets.ModelViewSet):
    queryset = ProductionMaterialPlan.objects.select_related(
        "production_order",
        "fabric",
    ).all()

    serializer_class = ProductionMaterialPlanCreateSerializer
    permission_classes = [IsAuthenticated]

    http_method_names = ["post", "head", "options"]