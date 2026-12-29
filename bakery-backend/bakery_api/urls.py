from rest_framework.routers import DefaultRouter
from .views import (
    CustomersViewSet, SuppliersViewSet, StaffViewSet, ProductsViewSet,
    IngredientsViewSet, RecipeViewSet, OrdersViewSet, OrderItemsViewSet,
    PaymentsViewSet, PurchaseOrdersViewSet
)

router = DefaultRouter()
router.register(r'customers', CustomersViewSet)
router.register(r'suppliers', SuppliersViewSet)
router.register(r'staff', StaffViewSet)
router.register(r'products', ProductsViewSet)
router.register(r'ingredients', IngredientsViewSet)
router.register(r'recipe', RecipeViewSet)
router.register(r'orders', OrdersViewSet)
router.register(r'order-items', OrderItemsViewSet)
router.register(r'payments', PaymentsViewSet)
router.register(r'purchase-orders', PurchaseOrdersViewSet)

urlpatterns = router.urls