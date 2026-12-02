
from django.shortcuts import render

# Create your views here.
from rest_framework import filters
from rest_framework.viewsets import ModelViewSet
from django_filters.rest_framework import DjangoFilterBackend
from .models import(
    Brand,
    Category,
    Product,
    ProductVariant,
)
from .serializers import(
    BrandSerializer,
    CategorySerializer,
    ProductSerializer,
    ProductVariantSerializer,
)
class BrandViewSet(ModelViewSet):
    queryset = Brand.objects.all().order_by("name")
    serializer_class = BrandSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = [
        "name",
        "description",
    ]
class CategoryViewSet(ModelViewSet):
    queryset = Category.objects.all().order_by("name")
    serializer_class = CategorySerializer
    filter_backends = [filters.SearchFilter]
    search_fields = [
        "name",
        "description",
    ]
class ProductViewSet(ModelViewSet):
    queryset = (
        Product.objects.select_related(
            "brand",
            "category",
        )
        .prefetch_related("variants")
        .order_by("-created_at")
    )

    serializer_class = ProductSerializer

    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]

    search_fields = [
        "sku",
        "name",
        "brand__name",
        "category__name",
        "description",
    ]

    filterset_fields = [
        "brand",
        "category",
        "gender",
        "is_active",
    ]

    ordering_fields = [
        "name",
        "sku",
        "selling_price",
        "created_at",
    ]

class ProductVariantViewSet(ModelViewSet):
    queryset = (
        ProductVariant.objects.select_related(
            "product",
            "product_brand",
            "product__category",
        )
        .order_by("-created_at")
    )
    serializer_class = ProductVariantSerializer
    search_fields = [
        "sku",
        "size",
        "color",
        "product_name",
        "product_brand_name",
    ]
    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]

    filter_fields = [
        "product",
        "size",
        "color",
        "is_active",
    ]
    ordering_fields = [
        "size",
        "color",
        "quantity",
        "created_at",
    ]

