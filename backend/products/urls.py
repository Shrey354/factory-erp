from rest_framework.routers import DefaultRouter
from .views import(
    BrandViewSet,
    CategoryViewSet,
    ProductVariantViewSet,
    ProductViewSet,
)
router = DefaultRouter()
router.register(
    "brands",
    BrandViewSet,
    basename = "brands"
)
router.register(
    "categories",
    CategoryViewSet,
    basename = "category"
)
router.register(
    "products",
    ProductViewSet,
    basename = "products",
)
router.register(
    "variants",
    ProductVariantViewSet,
    basename="variants",
)
urlpatterns = router.urls

