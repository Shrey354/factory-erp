
from decimal import Decimal

from django.db import transaction
from rest_framework import serializers

from .models import (
    Fabric,
    FabricType,
    ProductFabricRequirement,
    FabricStockTransaction,
)

from production.models import ProductionMaterialPlan


class FabricTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = FabricType
        fields = "__all__"


class FabricSerializer(serializers.ModelSerializer):
    opening_stock = serializers.DecimalField(
        max_digits=12,
        decimal_places=3,
        min_value=Decimal("0"),
        required=False,
        default=Decimal("0"),
        write_only=True,
    )

    class Meta:
        model = Fabric
        fields = "__all__"
        read_only_fields = [
            "created_at",
            "updated_at",
            "current_stock",
        ]

    def validate(self, attrs):
        if self.instance and "opening_stock" in attrs:
            raise serializers.ValidationError({
                "opening_stock": "Opening stock can only be entered when creating a fabric."
            })
        return attrs

    @transaction.atomic
    def create(self, validated_data):
        opening_stock = validated_data.pop(
            "opening_stock",
            Decimal("0"),
        )

        fabric = Fabric.objects.create(
            current_stock=opening_stock,
            **validated_data,
        )

        if opening_stock > 0:
            FabricStockTransaction.objects.create(
                fabric=fabric,
                transaction_type="ADJUSTMENT_IN",
                quantity=opening_stock,
                reference="Opening stock",
                notes="Initial fabric stock entry.",
            )

        return fabric


class ProductFabricRequirementSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(
        source="product.name",
        read_only=True,
    )
    product_sku = serializers.CharField(
        source="product.sku",
        read_only=True,
    )
    fabric_name = serializers.CharField(
        source="fabric.name",
        read_only=True,
    )
    fabric_code = serializers.CharField(
        source="fabric.code",
        read_only=True,
    )
    fabric_unit = serializers.CharField(
        source="fabric.unit",
        read_only=True,
    )

    class Meta:
        model = ProductFabricRequirement
        fields = "__all__"
        read_only_fields = [
            "created_at",
            "updated_at",
        ]

    def validate(self, data):
        product = data.get(
            "product",
            getattr(self.instance, "product", None),
        )
        fabric = data.get(
            "fabric",
            getattr(self.instance, "fabric", None),
        )

        if product and not product.is_active:
            raise serializers.ValidationError({
                "product": "This product is inactive."
            })

        if fabric and not fabric.is_active:
            raise serializers.ValidationError({
                "fabric": "This fabric is inactive."
            })

        return data


class FabricIssueSerializer(serializers.ModelSerializer):
    production_number = serializers.CharField(
        source="production_material_plan.production_order.production_number",
        read_only=True,
    )

    fabric_name = serializers.CharField(
        source="fabric.name",
        read_only=True,
    )

    class Meta:
        model = FabricStockTransaction
        fields = [
            "id",
            "fabric",
            "fabric_name",
            "production_material_plan",
            "production_number",
            "transaction_type",
            "quantity",
            "reference",
            "notes",
            "created_at",
        ]

        read_only_fields = [
            "fabric",
            "transaction_type",
            "created_at",
        ]

    def validate(self, data):
        plan = data.get("production_material_plan")
        quantity = data.get("quantity")

        if not plan:
            raise serializers.ValidationError({
                "production_material_plan":
                    "A production material plan is required."
            })

        if quantity is None or quantity <= 0:
            raise serializers.ValidationError({
                "quantity": "Issue quantity must be greater than zero."
            })

        return data

    @transaction.atomic
    def create(self, validated_data):
        plan_id = validated_data["production_material_plan"].id
        quantity = validated_data["quantity"]

        plan = ProductionMaterialPlan.objects.select_for_update().get(
            id=plan_id
        )

        fabric = Fabric.objects.select_for_update().get(
            id=plan.fabric_id
        )

        remaining_plan = (
            plan.planned_quantity - plan.issued_quantity
        )

        if quantity > remaining_plan:
            raise serializers.ValidationError({
                "quantity": (
                    f"Only {remaining_plan} {fabric.unit} "
                    "remain in the production material plan."
                )
            })

        if quantity > fabric.current_stock:
            raise serializers.ValidationError({
                "quantity": (
                    f"Insufficient stock. Available: "
                    f"{fabric.current_stock} {fabric.unit}."
                )
            })

        fabric.current_stock -= quantity
        fabric.save(
            update_fields=["current_stock", "updated_at"]
        )

        plan.issued_quantity += quantity
        plan.save(
            update_fields=["issued_quantity", "updated_at"]
        )

        return FabricStockTransaction.objects.create(
            fabric=fabric,
            production_material_plan=plan,
            transaction_type="PRODUCTION_ISSUE",
            quantity=quantity,
            reference=validated_data.get("reference", ""),
            notes=validated_data.get("notes", ""),
        )

class FabricReturnSerializer(serializers.ModelSerializer):
    production_number = serializers.CharField(
        source="production_material_plan.production_order.production_number",
        read_only=True
    )

    fabric_name = serializers.CharField(
        source="fabric.name",
        read_only=True
    )

    class Meta:
        model = FabricStockTransaction
        fields = [
            "id",
            "fabric",
            "fabric_name",
            "production_material_plan",
            "production_number",
            "transaction_type",
            "quantity",
            "reference",
            "notes",
            "created_at",
        ]
        read_only_fields = [
            "fabric",
            "transaction_type",
            "created_at",
        ]

    def validate(self, data):
        plan = data.get("production_material_plan")
        quantity = data.get("quantity")

        if not plan:
            raise serializers.ValidationError({
                "production_material_plan": "A production material plan is required."
            })

        if quantity is None or quantity <= 0:
            raise serializers.ValidationError({
                "quantity": "Return quantity must be greater than zero."
            })

        available = (
            plan.issued_quantity
            - plan.returned_quantity
            - plan.consumed_quantity
            - plan.wasted_quantity
        )

        if quantity > available:
            raise serializers.ValidationError({
                "quantity": f"Only {available} can be returned."
            })

        return data

    @transaction.atomic
    def create(self, validated_data):
        plan_id = validated_data["production_material_plan"].id

        plan = ProductionMaterialPlan.objects.select_for_update().get(
            id=plan_id
        )

        fabric = Fabric.objects.select_for_update().get(
            id=plan.fabric_id
        )

        quantity = validated_data["quantity"]

        available = (
            plan.issued_quantity
            - plan.returned_quantity
            - plan.consumed_quantity
            - plan.wasted_quantity
        )

        # Check again to prevent excessive returns
        if quantity > available:
            raise serializers.ValidationError({
                "quantity": f"Only {available} can be returned."
            })

        # Add returned fabric back to warehouse stock
        fabric.current_stock += quantity
        fabric.save(update_fields=["current_stock", "updated_at"])

        # Update total returned quantity
        plan.returned_quantity += quantity
        plan.save(update_fields=["returned_quantity", "updated_at"])

        # Create stock transaction
        return FabricStockTransaction.objects.create(
            fabric=fabric,
            production_material_plan=plan,
            transaction_type="PRODUCTION_RETURN",
            quantity=quantity,
            reference=validated_data.get("reference", ""),
            notes=validated_data.get("notes", ""),
        )

class FabricWasteSerializer(serializers.ModelSerializer):
    production_number = serializers.CharField(
        source="production_material_plan.production_order.production_number",
        read_only=True
    )

    fabric_name = serializers.CharField(
        source="fabric.name",
        read_only=True
    )

    class Meta:
        model = FabricStockTransaction
        fields = [
            "id",
            "fabric",
            "fabric_name",
            "production_material_plan",
            "production_number",
            "transaction_type",
            "quantity",
            "reference",
            "notes",
            "created_at",
        ]
        read_only_fields = [
            "fabric",
            "transaction_type",
            "created_at",
        ]

    def validate(self, data):
        plan = data.get(
            "production_material_plan",
            getattr(self.instance, "production_material_plan", None)
        )
        quantity = data.get("quantity")

        if not plan:
            raise serializers.ValidationError({
                "production_material_plan": "A production material plan is required."
            })

        if quantity is None or quantity <= 0:
            raise serializers.ValidationError({
                "quantity": "Wastage quantity must be greater than zero."
            })

        available = (
            plan.issued_quantity
            - plan.returned_quantity
            - plan.consumed_quantity
            - plan.wasted_quantity
        )

        if quantity > available:
            raise serializers.ValidationError({
                "quantity": f"Only {available} can be recorded as wastage."
            })

        return data

    @transaction.atomic
    def create(self, validated_data):
        plan_id = validated_data["production_material_plan"].id

        plan = ProductionMaterialPlan.objects.select_for_update().get(
            id=plan_id
        )

        quantity = validated_data["quantity"]

        available = (
            plan.issued_quantity
            - plan.returned_quantity
            - plan.consumed_quantity
            - plan.wasted_quantity
        )

        if quantity > available:
            raise serializers.ValidationError({
                "quantity": f"Only {available} can be recorded as wastage."
            })

        plan.wasted_quantity += quantity
        plan.save(update_fields=["wasted_quantity", "updated_at"])

        return FabricStockTransaction.objects.create(
            fabric=plan.fabric,
            production_material_plan=plan,
            transaction_type="WASTE",
            quantity=quantity,
            reference=validated_data.get("reference", ""),
            notes=validated_data.get("notes", ""),
        )

class FabricConsumptionSerializer(serializers.ModelSerializer):
    production_number = serializers.CharField(
        source="production_material_plan.production_order.production_number",
        read_only=True
    )

    fabric_name = serializers.CharField(
        source="fabric.name",
        read_only=True
    )

    class Meta:
        model = FabricStockTransaction
        fields = [
            "id",
            "fabric",
            "fabric_name",
            "production_material_plan",
            "production_number",
            "transaction_type",
            "quantity",
            "reference",
            "notes",
            "created_at",
        ]
        read_only_fields = [
            "fabric",
            "transaction_type",
            "created_at",
        ]

    def validate(self, data):
        plan = data.get("production_material_plan")
        quantity = data.get("quantity")

        if not plan:
            raise serializers.ValidationError({
                "production_material_plan": "A production material plan is required."
            })

        if quantity is None or quantity <= 0:
            raise serializers.ValidationError({
                "quantity": "Consumption quantity must be greater than zero."
            })

        available = (
            plan.issued_quantity
            - plan.returned_quantity
            - plan.consumed_quantity
            - plan.wasted_quantity
        )

        if quantity > available:
            raise serializers.ValidationError({
                "quantity": f"Only {available} can be recorded as consumed."
            })

        return data

    @transaction.atomic
    def create(self, validated_data):
        plan_id = validated_data["production_material_plan"].id

        plan = ProductionMaterialPlan.objects.select_for_update().get(
            id=plan_id
        )

        quantity = validated_data["quantity"]

        available = (
            plan.issued_quantity
            - plan.returned_quantity
            - plan.consumed_quantity
            - plan.wasted_quantity
        )

        if quantity > available:
            raise serializers.ValidationError({
                "quantity": f"Only {available} can be recorded as consumed."
            })

        plan.consumed_quantity += quantity
        plan.save(update_fields=["consumed_quantity", "updated_at"])

        return FabricStockTransaction.objects.create(
            fabric=plan.fabric,
            production_material_plan=plan,
            transaction_type="PRODUCTION_CONSUMPTION",
            quantity=quantity,
            reference=validated_data.get("reference", ""),
            notes=validated_data.get("notes", ""),
        )
class FabricStockTransactionHistorySerializer(serializers.ModelSerializer):
    fabric_name = serializers.CharField(
        source="fabric.name",
        read_only=True,
    )

    fabric_code = serializers.CharField(
        source="fabric.code",
        read_only=True,
    )

    production_number = serializers.CharField(
        source="production_material_plan.production_order.production_number",
        read_only=True,
        allow_null=True,
    )

    transaction_type_display = serializers.CharField(
        source="get_transaction_type_display",
        read_only=True,
    )

    class Meta:
        model = FabricStockTransaction
        fields = [
            "id",
            "fabric",
            "fabric_name",
            "fabric_code",
            "transaction_type",
            "transaction_type_display",
            "quantity",
            "production_material_plan",
            "production_number",
            "reference",
            "notes",
            "created_at",
        ]

        read_only_fields = fields