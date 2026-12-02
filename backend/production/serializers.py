
from decimal import Decimal
import uuid

from django.db import transaction
from rest_framework import serializers
from django.utils import timezone

from .models import ProductionOrder, ProductionMaterialPlan
from fabrics.models import ProductFabricRequirement


class ProductionMaterialPlanSerializer(serializers.ModelSerializer):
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
        model = ProductionMaterialPlan
        fields = [
            "id",
            "fabric",
            "fabric_name",
            "fabric_code",
            "fabric_unit",
            "quantity_per_unit",
            "wastage_percentage",
            "planned_quantity",
            "issued_quantity",
            "returned_quantity",
            "consumed_quantity",
            "wasted_quantity",
            "created_at",
            "updated_at",
        ]
        read_only_fields = fields


class ProductionOrderSerializer(serializers.ModelSerializer):
    production_number = serializers.CharField(read_only=True)
    pending_quantity = serializers.ReadOnlyField()
    progress_percentage = serializers.ReadOnlyField()
    days_late = serializers.ReadOnlyField()
    

    customer_name = serializers.CharField(
        source="customer.name",
        read_only=True,
    )
    product_name = serializers.CharField(
        source="product.name",
        read_only=True,
    )
    current_stage_display = serializers.CharField(
        source="get_current_stage_display",
        read_only=True,
    )
    status_display = serializers.CharField(
        source="get_status_display",
        read_only=True,
    )

    material_plans = ProductionMaterialPlanSerializer(
        many=True,
        read_only=True,
    )
    

    class Meta:
        model = ProductionOrder
        fields = [
            "id",
            "production_number",
            "customer",
            "customer_name",
            "product",
            "product_name",
            "quantity",
            "completed_quantity",
            "pending_quantity",
            "progress_percentage",
            "status",
            "status_display",
            "current_stage",
            "current_stage_display",
            "production_date",
            "due_date",
            "days_late",
            "created_at",
            "material_plans",
        ]
        read_only_fields = [
            "production_date",
            "created_at",
        ]

    def validate(self, data):
        quantity = data.get(
            "quantity",
            getattr(self.instance, "quantity", 0),
        )

        completed_quantity = data.get(
            "completed_quantity",
            getattr(self.instance, "completed_quantity", 0),
        )

        if completed_quantity > quantity:
            raise serializers.ValidationError({
                "completed_quantity":
                    "Completed quantity cannot exceed production quantity."
            })

        return data

    def _create_material_plans(self, production_order):
        requirements = ProductFabricRequirement.objects.filter(
            product=production_order.product,
            is_active=True,
            fabric__is_active=True,
        ).select_related("fabric")

        if not requirements.exists():
            raise serializers.ValidationError({
                "product": (
                    "This product has no active fabric requirements. "
                    "Please add its fabric requirements before creating "
                    "a production order."
                )
            })

        plans = []

        for requirement in requirements:
            base_quantity = (
                requirement.quantity_per_unit
                * Decimal(production_order.quantity)
            )

            wastage = (
                Decimal("1")
                + requirement.wastage_percentage / Decimal("100")
            )

            planned_quantity = (
                base_quantity * wastage
            ).quantize(Decimal("0.001"))

            plans.append(
                ProductionMaterialPlan(
                    production_order=production_order,
                    fabric=requirement.fabric,
                    quantity_per_unit=requirement.quantity_per_unit,
                    wastage_percentage=requirement.wastage_percentage,
                    planned_quantity=planned_quantity,
                )
            )

        ProductionMaterialPlan.objects.bulk_create(plans)

    @transaction.atomic
    def create(self, validated_data):
        production_number = (
            f"PO-{timezone.localdate().year}-"
            f"{uuid.uuid4().hex[:12].upper()}"
        )

        production_order = ProductionOrder.objects.create(
            production_number=production_number,
            **validated_data
        )

        self._create_material_plans(production_order)

        return production_order

    @transaction.atomic
    def update(self, instance, validated_data):
        product = validated_data.get("product", instance.product)
        quantity = validated_data.get("quantity", instance.quantity)

        planning_changed = (
            product != instance.product
            or quantity != instance.quantity
        )

        if planning_changed:
            has_issued_material = instance.material_plans.filter(
                issued_quantity__gt=0
            ).exists()

            if has_issued_material:
                raise serializers.ValidationError({
                    "quantity": (
                        "You cannot change the product or production "
                        "quantity after fabric has been issued."
                    )
                })

        # Check whether the user explicitly changed the status.
        status_was_provided = "status" in validated_data

        # Keep the previous status for cancellation handling.
        previous_status = instance.status

        instance = super().update(instance, validated_data)

        if planning_changed:
            instance.material_plans.all().delete()
            self._create_material_plans(instance)

        # Automatically calculate production status.
        if status_was_provided:
            # Respect an explicitly selected status.
            pass

        elif previous_status == "CANCELLED":
            instance.status = "CANCELLED"

        elif (
            instance.quantity > 0
            and instance.completed_quantity >= instance.quantity
        ):
            instance.status = "COMPLETED"

        elif (
            instance.due_date
            and timezone.localdate() > instance.due_date.date()
        ):
            instance.status = "LATE"

        elif instance.completed_quantity > 0:
            instance.status = "IN_PROGRESS"

        else:
            instance.status = "PENDING"

        instance.save(update_fields=["status"])

        return instance

class ProductionMaterialPlanSummarySerializer(serializers.ModelSerializer):
    production_number = serializers.CharField(
        source="production_order.production_number",
        read_only=True
    )

    fabric_name = serializers.CharField(
        source="fabric.name",
        read_only=True
    )

    fabric_code = serializers.CharField(
        source="fabric.code",
        read_only=True
    )
    material_plans = ProductionMaterialPlanSerializer(
        many=True,
        read_only=True,
    )
    current_stock = serializers.DecimalField(
        source="fabric.current_stock",
        max_digits=12,
        decimal_places=3,
        read_only=True
    )

    unaccounted_quantity = serializers.SerializerMethodField()

    class Meta:
        model = ProductionMaterialPlan
        fields = [
            "id",
            "production_order",
            "production_number",
            "fabric",
            "fabric_name",
            "fabric_code",
            "current_stock",
            "quantity_per_unit",
            "wastage_percentage",
            "planned_quantity",
            "issued_quantity",
            "returned_quantity",
            "consumed_quantity",
            "wasted_quantity",
            "unaccounted_quantity",
            "created_at",
            "updated_at",
        ]

        read_only_fields = fields

    def get_unaccounted_quantity(self, obj):
        return (
            obj.issued_quantity
            - obj.returned_quantity
            - obj.consumed_quantity
            - obj.wasted_quantity
        )
class ProductionMaterialPlanCreateSerializer(serializers.ModelSerializer):

    class Meta:
        model = ProductionMaterialPlan
        fields = [
            "id",
            "production_order",
            "fabric",
            "quantity_per_unit",
            "wastage_percentage",
            "planned_quantity",
            "issued_quantity",
            "returned_quantity",
            "consumed_quantity",
            "wasted_quantity",
        ]

        read_only_fields = [
            "id",
            "planned_quantity",
            "issued_quantity",
            "returned_quantity",
            "consumed_quantity",
            "wasted_quantity",
        ]

    def validate_fabric(self, fabric):
        if not fabric.is_active:
            raise serializers.ValidationError(
                "This fabric is inactive."
            )
        return fabric

    def validate(self, data):
        production_order = data["production_order"]
        fabric = data["fabric"]

        if ProductionMaterialPlan.objects.filter(
            production_order=production_order,
            fabric=fabric,
        ).exists():
            raise serializers.ValidationError({
                "fabric": (
                    "This fabric already exists in this production "
                    "order's material plan."
                )
            })

        return data

    def create(self, validated_data):
        production_order = validated_data["production_order"]

        quantity_per_unit = validated_data["quantity_per_unit"]
        wastage_percentage = validated_data.get(
            "wastage_percentage",
            Decimal("0"),
        )

        base_quantity = (
            quantity_per_unit * Decimal(production_order.quantity)
        )

        planned_quantity = (
            base_quantity
            * (Decimal("1") + wastage_percentage / Decimal("100"))
        ).quantize(Decimal("0.001"))

        return ProductionMaterialPlan.objects.create(
            **validated_data,
            planned_quantity=planned_quantity,
        )