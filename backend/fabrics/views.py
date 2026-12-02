

from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from rest_framework.viewsets import ModelViewSet

from .models import (
    Fabric,
    FabricType,
    ProductFabricRequirement,
    FabricStockTransaction,
    
)

from .serializers import (
    FabricSerializer,
    FabricTypeSerializer,
    ProductFabricRequirementSerializer,
    FabricIssueSerializer,
    FabricReturnSerializer,
    FabricWasteSerializer,
    FabricConsumptionSerializer,
    FabricStockTransactionHistorySerializer,
)


class FabricTypeViewSet(viewsets.ModelViewSet):
    queryset = FabricType.objects.all()
    serializer_class = FabricTypeSerializer
    permission_classes = [IsAuthenticated]

    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ["name", "description"]
    ordering_fields = ["name", "created_at"]


class FabricViewSet(viewsets.ModelViewSet):
    queryset = Fabric.objects.select_related(
        "fabric_type",
        "supplier",
    ).all()

    serializer_class = FabricSerializer
    permission_classes = [IsAuthenticated]

    filter_backends = [
        DjangoFilterBackend,
        SearchFilter,
        OrderingFilter,
    ]

    filterset_fields = [
        "fabric_type",
        "supplier",
        "color",
        "unit",
        "is_active",
    ]

    search_fields = [
        "code",
        "name",
        "color",
        "composition",
        "supplier_code",
        "lot_number",
        "fabric_type__name",
    ]

    ordering_fields = [
        "name",
        "code",
        "cost_per_unit",
        "current_stock",
        "created_at",
    ]


class ProductFabricRequirementViewSet(viewsets.ModelViewSet):
    queryset = ProductFabricRequirement.objects.select_related(
        "product",
        "fabric",
        "fabric__fabric_type",
    ).all()

    serializer_class = ProductFabricRequirementSerializer
    permission_classes = [IsAuthenticated]

    filter_backends = [
        DjangoFilterBackend,
        SearchFilter,
        OrderingFilter,
    ]

    filterset_fields = [
        "product",
        "fabric",
        "is_active",
    ]

    search_fields = [
        "product__name",
        "product__sku",
        "fabric__name",
        "fabric__code",
    ]

    ordering_fields = [
        "quantity_per_unit",
        "wastage_percentage",
        "created_at",
    ]

    ordering = ["product__name"]

class FabricIssueViewSet(ModelViewSet):
    queryset = FabricStockTransaction.objects.select_related(
        "fabric",
        "production_material_plan",
        "production_material_plan__production_order",
    ).filter(
        transaction_type="PRODUCTION_ISSUE"
    )

    serializer_class = FabricIssueSerializer
    permission_classes = [IsAuthenticated]

    http_method_names = ["get", "post", "head", "options"]
class FabricReturnViewSet(ModelViewSet):
    queryset = FabricStockTransaction.objects.select_related(
        "fabric",
        "production_material_plan",
        "production_material_plan__production_order"
    ).filter(
        transaction_type="PRODUCTION_RETURN"
    )

    serializer_class = FabricReturnSerializer
    permission_classes = [IsAuthenticated]

    http_method_names = ["get", "post", "head", "options"]
class FabricWasteViewSet(ModelViewSet):
    queryset = FabricStockTransaction.objects.select_related(
        "fabric",
        "production_material_plan",
        "production_material_plan__production_order"
    ).filter(
        transaction_type="WASTE"
    )

    serializer_class = FabricWasteSerializer
    permission_classes = [IsAuthenticated]

    http_method_names = ["get", "post", "head", "options"]

class FabricConsumptionViewSet(ModelViewSet):
    queryset = FabricStockTransaction.objects.select_related(
        "fabric",
        "production_material_plan",
        "production_material_plan__production_order"
    ).filter(
        transaction_type="PRODUCTION_CONSUMPTION"
    )

    serializer_class = FabricConsumptionSerializer
    permission_classes = [IsAuthenticated]

    http_method_names = ["get", "post", "head", "options"]

class FabricStockHistoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = FabricStockTransaction.objects.select_related(
        "fabric",
        "production_material_plan",
        "production_material_plan__production_order",
    ).all()

    serializer_class = FabricStockTransactionHistorySerializer

    permission_classes = [IsAuthenticated]

    filter_backends = [DjangoFilterBackend, OrderingFilter]

    filterset_fields = ["fabric", "transaction_type"]

    ordering_fields = [
        "created_at",
        "quantity",
        "transaction_type",
    ]

    ordering = ["-created_at"]