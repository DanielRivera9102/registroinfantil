from rest_framework import serializers
from .models import citas

class ScopedFieldsMixin:
    scoped_fields = {}  

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        request = self.context.get('request')
        if request is None:
            return
        for name, scope in self.scoped_fields.items():
            field = self.fields.get(name)
            if field is None:
                continue
            target = getattr(field, 'child_relation', field)
            if hasattr(target, 'queryset'):
                field.queryset = scope(request.user)


class CitasSerializer(serializers.ModelSerializer):
    madre_nombre = serializers.CharField(source='madre.nombre',read_only=True)
    personal_nombre = serializers.CharField(source='personal.nombre',read_only=True)
    class Meta:
        model = citas
        fields = [
            'tipo_cita',
            'nombre',
            'fecha',
            'madre',
            'madre_nombre',
            'personal',
            'personal_nombre',
        ]
    read_only_fields = ['id']