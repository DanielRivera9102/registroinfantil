from django.db import models
from vacunacion.models import *
from .utils.fechas import fecha_no_pasada

class Citas(models.Model):
    class Tipo(models.Choices):
        CONSULTA = "Consulta"
        VACUNA = "Vacuna"
    class Estado(models.Choices):
        PENDIENTE = "Pentiende"
        ATRASADO = "Atrasado"
        REALIZADO = "Realizado"
    tipo = models.CharField(choices=Tipo.choices, max_length=20, null=False)
    descripcion = models.CharField(max_length=400, null=True, blank=True)
    fecha = models.DateField(validators=[fecha_no_pasada], null=False)
    personal = models.ForeignKey(PersonalSalud, on_delete=models.PROTECT)
    madre = models.ForeignKey(Madre, on_delete=models.PROTECT)
    nino = models.ForeignKey(Nino, on_delete=models.PROTECT, blank=True, null=True)
    estado = models.CharField(choices=Estado.choices, max_length=20, default=Estado.PENDIENTE, null=False)