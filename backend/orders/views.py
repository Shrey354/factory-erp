
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter

from .models import Order
from .serializers import OrderSerializer


class OrderViewSet(viewsets.ModelViewSet):

    queryset = (
        Order.objects
        .select_related("customer")
        .prefetch_related("items__product")
    )

    serializer_class = OrderSerializer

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
        "customer",
    ]

    search_fields = [
        "order_number",
        "customer__name",
        "items__product__name",
    ]

    ordering_fields = [
        "order_date",
        "expected_delivery_date",
        "total_amount",
        "status",
    ]

    ordering = [
        "-order_date",
    ]
