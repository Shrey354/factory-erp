
from rest_framework import serializers

from fabrics.models import Fabric
from products.models import Product


class FabricInventorySerializer(serializers.ModelSerializer):
    item_type = serializers.SerializerMethodField()
    item_name = serializers.CharField(source="name", read_only=True)
    item_code = serializers.CharField(source="code", read_only=True)
    stock_status = serializers.SerializerMethodField()

    class Meta:
        model = Fabric
        fields = [
            "id",
            "item_type",
            "item_name",
            "item_code",
            "current_stock",
            "minimum_stock",
            "unit",
            "stock_status",
            "is_active",
        ]

    def get_item_type(self, obj):
        return "FABRIC"

    def get_stock_status(self, obj):
        if obj.current_stock <= 0:
            return "OUT_OF_STOCK"
        if obj.current_stock <= obj.minimum_stock:
            return "LOW_STOCK"
        return "IN_STOCK"


class ProductInventorySerializer(serializers.ModelSerializer):
    item_type = serializers.SerializerMethodField()
    item_name = serializers.CharField(source="name", read_only=True)
    item_code = serializers.CharField(source="sku", read_only=True)
    current_stock = serializers.SerializerMethodField()
    unit = serializers.SerializerMethodField()
    stock_status = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id",
            "item_type",
            "item_name",
            "item_code",
            "current_stock",
            "minimum_stock",
            "unit",
            "stock_status",
            "is_active",
        ]

    def get_item_type(self, obj):
        return "PRODUCT"

    def get_current_stock(self, obj):
        return sum(
            variant.quantity
            for variant in obj.variants.all()
            if variant.is_active
        )

    def get_unit(self, obj):
        return "pieces"

    def get_stock_status(self, obj):
        stock = self.get_current_stock(obj)

        if stock <= 0:
            return "OUT_OF_STOCK"
        if stock <= obj.minimum_stock:
            return "LOW_STOCK"
        return "IN_STOCK"
