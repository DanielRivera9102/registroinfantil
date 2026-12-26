from ..models import *
from accounts.models import Usuario

class ScopedFieldsMixin:
    scoped_fields = {}  # {'nombre_campo': funcion_de_scope}
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        request = self.context.get('request')
        if request is None:
            return 
        for name, scope in self.scoped_fields.items():
            field = self.fields.get(name)
            if field is not None and hasattr(field, 'queryset'):
                field.queryset = scope(request.user)

def ninos_visibles(user):
    if not user.is_authenticated:
        return Nino.objects.none()
    qs = Nino.objects.select_related('madre','localidad')
    if user.rol == Usuario.Rol.SUPERVISOR:
        return qs
    if user.rol == Usuario.Rol.PERSONAL_SALUD:
        personal = getattr(user, 'personal', None)
        if personal:
            return qs.filter(localidad_id=personal.localidad_id)
    if user.rol == Usuario.Rol.FAMILIAR:
        madre = getattr(user, 'madre', None)
        if madre:
            return qs.filter(madre=madre)
    return Nino.objects.none()

def vacunas_visibles(user):
    if not user.is_authenticated:
        return Vacuna.objects.none()
    qs = Vacuna.objects.select_related('nino','personal','tipo_vacuna')
    if user.rol == Usuario.Rol.SUPERVISOR:
        return qs
    if user.rol == Usuario.Rol.PERSONAL_SALUD:
        personal = getattr(user, 'personal', None)
        if personal:
            return qs.filter(nino__localidad=user.personal.localidad)
    if user.rol == Usuario.Rol.FAMILIAR:
        madre = getattr(user, 'madre', None)
        if madre:
            return qs.filter(nino__madre = user.madre)
    return Vacuna.objects.none()

def madres_visibles(user):
    if not user.is_authenticated:
        return Madre.objects.none()
    qs = Madre.objects.select_related('localidad')
    if user.rol == Usuario.Rol.SUPERVISOR:
        return qs
    if user.rol == Usuario.Rol.PERSONAL_SALUD:
        personal = getattr(user, 'personal', None)
        if personal:
            return qs.filter(localidad_id=personal.localidad_id)
    if user.rol == Usuario.Rol.FAMILIAR:
        madre = getattr(user, 'madre', None)
        if madre:
            return qs.filter(id=madre.id)
    return Madre.objects.none()

def localidades_visibles(user):
    if not user.is_authenticated:
        return Localidad.objects.none()
    qs = Localidad.objects.all()
    if user.rol == Usuario.Rol.PERSONAL_SALUD:
        personal = getattr(user, 'personal', None)
        if personal:
            return qs.filter(id=personal.localidad_id)
    if user.rol == Usuario.Rol.SUPERVISOR:
        return qs
    return Localidad.objects.none()

def personal_visibles(user):
    if not user.is_authenticated:
        return PersonalSalud.objects.all()  
    qs = PersonalSalud.objects.select_related('localidad')    
    if user.rol == Usuario.Rol.SUPERVISOR:
        return qs
    if user.rol == Usuario.Rol.PERSONAL_SALUD and user.rol != Usuario.Rol.SUPERVISOR:
        personal = getattr(user, 'personal', None)
        if personal:
            return qs.filter(localidad_id=personal.localidad_id)
    return PersonalSalud.objects.none()