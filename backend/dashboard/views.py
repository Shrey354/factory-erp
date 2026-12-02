from django.shortcuts import render
from django.utils import timezone
from django.db.models.functions import TruncMonth
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from products.models import Product
from orders.models import Order
from customers.models import Customer
from suppliers.models import Supplier
from fabrics.models import Fabric
from production.models import ProductionOrder
from django.db.models import F

from django.db.models import(
    Sum,
    F,
)
# Create your views here.
class DashboardAPIView(APIView):

    permission_classes = [
        IsAuthenticated
    ]
    def get(self, request):
        today = timezone.localdate()
        #Basic KPI's
        total_products = (
            Product.objects.count()
        )
        total_orders = (
            Order.objects.count()
        )
        total_customers = (
            Customer.objects.count()
        )
        total_suppliers = (
            Supplier.objects.count()
        )

        #Total Sales
        total_sales = (
            Order.objects.filter(status = "COMPLETED")
            .aggregate(
                total = Sum("total_amount")
            )["total"]
            or 0
        )
        #Todays Production
        todays_production = (
            ProductionOrder.objects.filter(
                production_date = today
            )
            .aggregate(
                total = Sum("completed_quantity")
            )["total"]
            or 0
        )
        #Remaining_Production
        remaining_production = 0
        remaining_production_orders = ProductionOrder.objects.all()
        for production in remaining_production_orders:
            remaining = int(production.quantity or 0) - int(
                production.completed_quantity or 0
            )

            if remaining>0:
                remaining_production += remaining

        #Low_Fabric_Stock
        
        # Low Fabric Stock
        low_stock_queryset = (
            Fabric.objects.filter(
                current_stock__lte=F("minimum_stock"),
                is_active=True,
            )
            .select_related("supplier")
            .order_by("current_stock")
        )
        low_stock_fabric_count = low_stock_queryset.count()


        #Remaining Orders
        remaining_orders = (
                Order.objects.exclude(status__in=["COMPLETED","DISPATCHED", "CANCELLED"]
            )
        ).count()

        #Monthly Sales
        monthly_sales = (
            Order.objects.filter(status__in =["COMPLETED","DISPATCHED"])
            .annotate(month = TruncMonth("order_date")).values("month")
            .annotate(sales = Sum("total_amount")).order_by("month")
        )
        monthly_sales_data = []
        for item in monthly_sales:
            monthly_sales_data.append({
                "month" : item["month"].strftime("%b %Y"),
                "sales" : float(item["sales"] or 0),
            })
        
        # Sales by Customer
        sales_by_customer = (
            Order.objects.filter(
                status__in=["COMPLETED", "DISPATCHED"]
            )
            .values("customer__name")
            .annotate(
                sales=Sum("total_amount")
            )
            .order_by("-sales")
        )

        sales_by_customer_data = []

        for item in sales_by_customer:
            sales_by_customer_data.append({
                "customer": item["customer__name"],
                "sales": float(item["sales"] or 0),
            })


        #Recent Orders
        recent_orders = (
            Order.objects.select_related("customer").order_by("-order_date")[:10]
        )
        recent_orders_data = []
        for order in recent_orders:
            recent_orders_data.append({
                "order_number" : order.order_number,
                "customer" : order.customer.name,
                "order_date" : order.order_date.strftime("%Y-%m-%d"),
                "total_amount" : float(order.total_amount),
                "status" : order.status,
            })

        #LOw_stock_fabric
        
        # Low Stock Fabric Data
        low_stock_data = []

        for fabric in low_stock_queryset:
            low_stock_data.append({
                "name": fabric.name,
                "supplier": (
                    fabric.supplier.company_name
                    if fabric.supplier
                    else "No supplier"
                ),
                "quantity": float(fabric.current_stock),
                "unit": fabric.unit,
                "minimum_stock": float(fabric.minimum_stock),
            })

        #Final Response

        return Response({
            "summary": {
                "total_products" : total_products,
                "total_orders": total_orders,
                "total_customers": total_customers,
                "total_suppliers": total_suppliers,
                "total_sales" : float(total_sales),
                "total_production" : int(todays_production),
                "remaining_production" : int(remaining_production),
                "low_stock_fabric_count": low_stock_fabric_count,
                "remaining_orders" : remaining_orders,
            },
            "monthly_sales": monthly_sales_data,
            "sales_by_customer": sales_by_customer_data,
            "recent_orders": recent_orders_data,
            "low_stock_materials": low_stock_data,
        })



    

