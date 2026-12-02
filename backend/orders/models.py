
from django.db import models
from django.core.validators import MinValueValidator
from decimal import Decimal


class Order(models.Model):

    STATUS_CHOICES = [
        ("PENDING", "Pending"),
        ("PROCESSING", "Processing"),
        ("COMPLETED", "Completed"),
        ("DISPATCHED", "Dispatched"),
        ("CANCELLED", "Cancelled"),
    ]

    order_number = models.CharField(
        max_length=50,
        unique=True,
    )

    customer = models.ForeignKey(
        "customers.Customer",
        on_delete=models.PROTECT,
        related_name="orders",
    )

    order_date = models.DateTimeField(
        auto_now_add=True,
    )

    expected_delivery_date = models.DateField(
        null=True,
        blank=True,
    )

    notes = models.TextField(
        blank=True,
    )

    total_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=Decimal("0.00"),
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="PROCESSING",
    )

    def update_total_amount(self):
        total = sum(
            (item.subtotal for item in self.items.all()),
            Decimal("0.00"),
        )

        Order.objects.filter(pk=self.pk).update(
            total_amount=total
        )

        self.total_amount = total

    def __str__(self):
        return self.order_number


class OrderItem(models.Model):

    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name="items",
    )

    product = models.ForeignKey(
        "products.Product",
        on_delete=models.PROTECT,
        related_name="order_items",
    )

    quantity = models.PositiveIntegerField(
        default=1,
        validators=[MinValueValidator(1)],
    )

    unit_price = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=Decimal("0.00"),
        validators=[MinValueValidator(0)],
    )

    @property
    def subtotal(self):
        return self.quantity * self.unit_price

    def save(self, *args, **kwargs):
        old_order = None

        if self.pk:
            old_order_id = (
                OrderItem.objects
                .filter(pk=self.pk)
                .values_list("order_id", flat=True)
                .first()
            )

            if old_order_id and old_order_id != self.order_id:
                old_order = Order.objects.filter(
                    pk=old_order_id
                ).first()

        super().save(*args, **kwargs)

        if old_order:
            old_order.update_total_amount()

        self.order.update_total_amount()

    def delete(self, *args, **kwargs):
        order = self.order

        super().delete(*args, **kwargs)

        order.update_total_amount()

    def __str__(self):
        return f"{self.order.order_number} - {self.product}"
