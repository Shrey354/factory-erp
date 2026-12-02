from rest_framework.routers import DefaultRouter
from .views import (
    ProductionOrderViewSet,
    ProductionMaterialPlanSummaryViewSet,
    ProductionMaterialPlanViewSet,
)
router = DefaultRouter()
router.register(
    "production-orders",
    ProductionOrderViewSet,
    basename = "production-order",
)
router.register(
    "material-plan-summaries",
    ProductionMaterialPlanSummaryViewSet,
    basename="material-plan-summary"
)
router.register(
    "material-plans",
    ProductionMaterialPlanViewSet,
    basename="material-plan",
)

urlpatterns = router.urls
