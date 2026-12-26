import { AbstractControl, ValidationErrors } from '@angular/forms';

export function fechaNoFutura(control: AbstractControl): ValidationErrors | null {
  if (!control.value) return null;

  const hoy = new Date();
  const fecha = new Date(control.value + 'T00:00:00');

  hoy.setHours(0, 0, 0, 0);

  return fecha > hoy ? { fechaFutura: true } : null;
}

export function fechaNoPasada(control: AbstractControl): ValidationErrors | null {
  if (!control.value) return null;

  const hoy = new Date();
  const fecha = new Date(control.value + 'T00:00:00');

  hoy.setHours(0, 0, 0, 0);

  return fecha < hoy ? { fechaPasada: true } : null;
}