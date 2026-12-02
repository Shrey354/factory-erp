from rest_framework import serializers
from .models import(
    Brand,
    Category,
    Product,
    ProductVariant,
)
class BrandSerializer(serializers.ModelSerializer):
    class Meta:
        model = Brand
        fields = "__all__"
class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = "__all__"
class ProductVariantSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductVariant 
        fields = "__all__"
        read_only_fields =[
            "created_at",
            "updated_at",
        ]
class ProductSerializer(serializers.ModelSerializer):
    brand_name = serializers.CharField(
        source="brand.name",
        read_only=True,
    )

    category_name = serializers.CharField(
        source="category.name",
        read_only=True,
    )
    variants = ProductVariantSerializer(
        many = True,
        read_only = True,
    )
    total_stock = serializers.SerializerMethodField()
    available_sizes = serializers.SerializerMethodField()
    available_colors = serializers.SerializerMethodField()
    stock_status = serializers.SerializerMethodField()

    def get_total_stock(self, obj):
        variant_stock = sum(
            obj.variants.filter(is_active=True)
            .values_list("quantity", flat=True)
        )

        return obj.opening_stock + variant_stock

    def get_available_sizes(self,obj):
        return sorted(set(
            obj.variants.filter(is_active=True)
            .values_list("size", flat=True)
        ))
    def get_available_colors(self,obj):
        return sorted(set(
            obj.variants.filter(is_active=True)
            .values_list("color", flat=True)
        ))
    def get_stock_status(self,obj):
        total = self.get_total_stock(obj)
        if total == 0:
            return "OUT_OF_STOCK"
        if total <= obj.minimum_stock:
            return "LOW_STOCK"
        return "IN_STOCK"
    def create(self, validated_data):
        variants_data = validated_data.pop("variants", [])
        product = Product.objects.create(**validated_data)
        for variant_data in variants_data:
            variant_data.pop("product",None)
            ProductVariant.objects.create(
                product=product,
                **variant_data
            )
        return product
    def update(self, instance, validated_data):
        variants_data = validated_data.pop("variants", None)

        # Update product information
        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        instance.save()

        # Update variants only when supplied
        if variants_data is not None:
            for variant_data in variants_data:
                variant_id = variant_data.pop("id", None)
                variant_data.pop("product", None)

                if variant_id:
                    variant = instance.variants.get(id=variant_id)

                    for attr, value in variant_data.items():
                        setattr(variant, attr, value)

                    variant.save()

                else:
                    ProductVariant.objects.create(
                        product=instance,
                        **variant_data
                    )

        return instance
    class Meta:
        model = Product
        fields = "__all__"
        read_only_fields = [
            "created_at",
            "updated_at",
        ]