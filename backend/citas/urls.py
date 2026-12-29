from rest_framework.routers import DefaultRouter
from .views import *


router = DefaultRouter()
router.register('citas',CitasViewSet, 'citas')
urlpatterns = router.urls