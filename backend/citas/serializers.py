from rest_framework import serializers
from .models import Citas
from .utils.fechas import fecha_no_pasada
from .utils.filtros import *


class CitasSerializer(serializers.ModelSerializer):
    madre_nombre = serializers.CharField(source='madre.nombre',read_only=True)
    personal_nombre = serializers.CharField(source='personal.nombre',read_only=True)
    nino_nombre = serializers.CharField(source='nino.nombre',read_only=True)
    scoped_fields = { 'madre': madres_visibles , 'localidad': localidades_visibles, 'nino': ninos_visibles }
    
    class Meta:
        model = Citas
        fields = [
            'tipo',
            'descripcion',
            'fecha',
            'madre',
            'madre_nombre',
            'personal',
            'personal_nombre',
            'nino',
            'nino_nombre',
            'estado',
        ]
        
        read_only_fields = ['id']

    def validate_fecha(self, value):
        return fecha_no_pasada(fecha=value)