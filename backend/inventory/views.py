from django.shortcuts import render

# Create your views here.

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from fabrics.models import Fabric
from products.models import Product

from .serializers import (
    FabricInventorySerializer,
    ProductInventorySerializer,
)


class InventoryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        fabrics = Fabric.objects.filter(
            is_active=True
        ).select_related("fabric_type")

        products = Product.objects.filter(
            is_active=True
        ).prefetch_related("variants")

        fabric_data = FabricInventorySerializer(
            fabrics,
            many=True,
        ).data

        product_data = ProductInventorySerializer(
            products,
            many=True,
        ).data

        inventory = list(fabric_data) + list(product_data)

        total_items = len(inventory)

        low_stock_items = [
            item for item in inventory
            if item["stock_status"] == "LOW_STOCK"
        ]

        out_of_stock_items = [
            item for item in inventory
            if item["stock_status"] == "OUT_OF_STOCK"
        ]

        return Response({
            "summary": {
                "total_items": total_items,
                "total_fabrics": len(fabric_data),
                "total_products": len(product_data),
                "low_stock_items": len(low_stock_items),
                "out_of_stock_items": len(out_of_stock_items),
            },
            "inventory": inventory,
        })
