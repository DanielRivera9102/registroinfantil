from django.shortcuts import render
from rest_framework import viewsets
from accounts.permissions import *
from .models import *
from .serializers import *

class CitasViewSet(viewsets.ModelViewSet):
    queryset = Citas.objects.all()
    serializer_class = CitasSerializer
    permission_classes = [EsSupervisor | EsFamiliar | EsPersonalSalud, PermisosCita, EditarCita ]
    def get_queryset(self):
        return citas_visibles(self.request.user)
    
    def perform_create(self, serializer):
        user = self.request.user
        if user.rol == Usuario.Rol.PERSONAL_SALUD:
            serializer.save(personal=user.personal)
        else:
            serializer.save()