from django.db import models
from vacunacion.models import *
from .utils.fechas import fecha_no_pasada

class citas(models.Model):
    class tipo(models.Choices):
        ...
    tipo_cita = models.CharField(choices=tipo.choices, max_length=20)
    descripcion = models.CharField(max_length=400, null=True, blank=True)
    fecha = models.DateField(validators=[fecha_no_pasada], null=False)
    #personal = models.ManyToManyField(PersonalSalud, on_delete=models.PROTECT, null=False)
    #familiar = models.ManyToManyField(Madre, on_delete=models.PROTECT, null=False)
    #nino = models.ManyToManyField(Nino, on_delete=models.PROTECT, blank=True, null=True)
    activa = models.BooleanField(default=False, null=False) 