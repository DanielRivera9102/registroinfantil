from django.core.exceptions import ValidationError
from django.utils import timezone


def fecha_no_futura(value):
    if value > timezone.localdate():
        raise ValidationError(
            "La fecha no puede ser posterior a la actual."
        )


def fecha_no_pasada(value):
    if value < timezone.localdate():
        raise ValidationError(
            "La fecha no puede ser anterior a la actual."
        )