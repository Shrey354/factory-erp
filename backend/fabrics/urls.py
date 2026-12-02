from rest_framework.routers import DefaultRouter
from .views import(
    FabricViewSet,
    FabricTypeViewSet,
    ProductFabricRequirementViewSet,
    FabricIssueViewSet,
    FabricReturnViewSet,
    FabricWasteViewSet,
    FabricConsumptionViewSet,
    FabricStockHistoryViewSet,
)
router = DefaultRouter()
router.register(
    "fabric-types",
    FabricTypeViewSet,
    basename = "fabric-types",
)
router.register(
    "fabrics",
    FabricViewSet,
    basename = "fabrics",
)
router.register(
    "product-fabric-requirements",
    ProductFabricRequirementViewSet,
    basename="product-fabric-requirement",
)
router.register(
    "fabric-issues",
    FabricIssueViewSet,
    basename="fabric-issue",
)
router.register(
    "fabric-returns",
    FabricReturnViewSet,
    basename="fabric-return"
)
router.register(
    "fabric-waste",
    FabricWasteViewSet,
    basename="fabric-waste"
)
router.register(
    "fabric-consumption",
    FabricConsumptionViewSet,
    basename="fabric-consumption"
)
router.register(
    "fabric-stock-history",
    FabricStockHistoryViewSet,
    basename="fabric-stock-history",
)
urlpatterns = router.urls