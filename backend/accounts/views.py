from django.shortcuts import render
from rest_framework import viewsets, generics
from rest_framework.permissions import IsAdminUser
from .permissions import *
from .models import Usuario
from .serializers import UsuarioSerializer, MeSerializer

# Create your views here.

class MeView(generics.RetrieveAPIView):
    serializer_class = MeSerializer
    permission_classes = [EsSupervisor | EsFamiliar | EsPersonalSalud, IsAdminUser]
    
    def get_object(self):
        return self.request.user

class UsuarioViewSet(viewsets.ModelViewSet):
    queryset = Usuario.objects.select_related('personal','madre').all()
    serializer_class = UsuarioSerializer
    permission_classes = [EsSupervisor]