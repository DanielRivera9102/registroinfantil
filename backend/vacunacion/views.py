from django.shortcuts import render
from rest_framework import viewsets
from rest_framework.permissions import IsAdminUser
from accounts.permissions import *
from .models import *
from .serializers import *

#def get_queryset queryset.filter(self.request.user.madre) 
#puede ser declarado fuera del viewset pero es necesario llamar esa funcion desde una funcion propia del view definida getqueryset
class VacunaViewSet(viewsets.ModelViewSet):
    def get_queryset(self):
        return vacunas_visibles(self.request.user)
    serializer_class = VacunaSerializer
    permission_classes = [(EsFamiliar | EsSupervisor | EsPersonalSalud), PermisosVacuna, EditarVacuna]

    def perform_create(self, serializer):
        user = self.request.user
        if user.rol == Usuario.Rol.PERSONAL_SALUD:
            serializer.save(personal=user.personal)
        else:
            serializer.save()

""" No sirve de nada en verdad ya que ya esta el editar vacunas y el read only
    def perform_update(self, serializer):
        user = self.request.user
        if user.rol == Usuario.Rol.PERSONAL_SALUD:
            serializer.save(personal=user.personal)
        else:
            serializer.save()
"""

class MadreViewSet(viewsets.ModelViewSet):
    def get_queryset(self):
        return(madres_visibles(self.request.user))
    serializer_class = MadreSerializer
    permission_classes = [(EsSupervisor | EsPersonalSalud | EsFamiliar), PermisosMadre]

class NinoViewSet(viewsets.ModelViewSet):

    def get_queryset(self):
        return(ninos_visibles(self.request.user))
    serializer_class = NinoSerializer
    permission_classes = [(EsFamiliar | EsSupervisor | EsPersonalSalud), PermisosNino] # | es importante para que lo tome como cualquiera

class TipoVacunaViewSet(viewsets.ModelViewSet):
    queryset = TipoVacuna.objects.all()
    serializer_class = TipoVacunaSerializer
    permission_classes = [(EsSupervisor | EsPersonalSalud | EsFamiliar), PermisosTipoVacuna]

class LocalidadViewSet(viewsets.ModelViewSet):
    queryset = Localidad.objects.all()
    def get_queryset(self):
        return localidades_visibles(self.request.user)
    serializer_class = LocalidadSerializer
    permission_classes = [(EsSupervisor | EsPersonalSalud | EsFamiliar), PermisosLocalidad]

class PersonalSaludViewSet(viewsets.ModelViewSet):
    queryset = PersonalSalud.objects.select_related('localidad').all()
    serializer_class = PersonalSaludSerializer
    permission_classes = [(EsSupervisor | EsPersonalSalud), PermisosPersonal ]
    def get_queryset(self):
        return personal_visibles(self.request.user)