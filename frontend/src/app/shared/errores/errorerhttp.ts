import { HttpErrorResponse } from '@angular/common/http';

export function mensajeError(err: HttpErrorResponse, porDefecto: string): string {
    if (err.status === 0) return 'No se pudo conectar con el servidor.';
    if (err.status === 401) return 'Su sesión expiró.';
    if (err.status === 403) return 'No tiene permisos para realizar esta acción.';
    if (err.status === 404) return 'El registro no existe.';
    const cuerpo = err.error;
    if (typeof cuerpo?.detail === 'string') {
      return cuerpo.detail;
    }
    if (cuerpo && typeof cuerpo === 'object') {
      const mensajes = Object.values(cuerpo)
        .flat()
        .filter((m): m is string => typeof m === 'string');
      if (mensajes.length) {
        return mensajes.join(' ');
      }
    }
    if (err.status === 400) return 'El registro contiene datos inválidos.';
    return porDefecto;
  }
