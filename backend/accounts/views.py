from django.shortcuts import render
from django.contrib.auth import get_user_model
from rest_framework.viewsets import ModelViewSet
from .permissions import IsAdminUser
from .serializers import UserSerializer
# Create your views here.

User = get_user_model()
class UserViewSet(ModelViewSet):
    queryset = User.objects.all().order_by("username")
    serializer_class = UserSerializer
    permission_classes = [
        IsAdminUser,
    ]
    search_fields = [
        "username",
        "first_name",
        "last_name",
        "email",
        "phone",
    ]
    ordering_fields = [
        "username",
        "date_joined",
    ]