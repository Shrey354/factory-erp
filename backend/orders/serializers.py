
from rest_framework import serializers
from django.db import transaction

from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):

    product_name = serializers.CharField(
        source="product.name",
        read_only=True,
    )

    subtotal = serializers.ReadOnlyField()

    class Meta:
        model = OrderItem

        fields = [
            "id",
            "product",
            "product_name",
            "quantity",
            "unit_price",
            "subtotal",
        ]

        read_only_fields = [
            "id",
            "subtotal",
        ]


class OrderSerializer(serializers.ModelSerializer):

    customer_name = serializers.CharField(
        source="customer.name",
        read_only=True,
    )

    items = OrderItemSerializer(
        many=True,
    )

    status_display = serializers.CharField(
        source="get_status_display",
        read_only=True,
    )

    class Meta:
        model = Order

        fields = [
            "id",
            "order_number",
            "customer",
            "customer_name",
            "order_date",
            "expected_delivery_date",
            "notes",
            "total_amount",
            "status",
            "status_display",
            "items",
        ]

        read_only_fields = [
            "id",
            "order_date",
            "total_amount",
        ]

    def validate_items(self, value):
        if not value:
            raise serializers.ValidationError(
                "An order must contain at least one item."
            )

        return value

    @transaction.atomic
    def create(self, validated_data):

        items_data = validated_data.pop("items")

        order = Order.objects.create(
            **validated_data
        )

        for item_data in items_data:
            OrderItem.objects.create(
                order=order,
                **item_data
            )

        order.refresh_from_db()

        return order

    @transaction.atomic
    def update(self, instance, validated_data):

        items_data = validated_data.pop(
            "items",
            None,
        )

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        instance.save()

        if items_data is not None:

            instance.items.all().delete()

            for item_data in items_data:
                OrderItem.objects.create(
                    order=instance,
                    **item_data
                )

            instance.refresh_from_db()

        return instance
