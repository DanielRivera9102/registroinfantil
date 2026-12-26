export interface VacunaPendiente {
  id: number;
  nombre: string;
  edad_recomendada_meses: number
}

export interface esquema_al_dia {
  edad_meses: number;
  esquema_completo: boolean;
  vacunas_pendientes: VacunaPendiente[];
}

export interface NinoModel {
    id : number;
    nombre : string;
    apellido : string;    
    cui? : string | null;
    fecha_nacimiento : string;
    sexo : string;
    localidad : number;
    localidad_nombre : string;
    madre : number;
    madre_nombre : string;
    esquema_al_dia : esquema_al_dia;
}

export interface NinoCreate {
    cui? : string;
    nombre : string;
    apellido : string;
    sexo : string;
    fecha_nacimiento : string;
    localidad : number;
    madre : number;
}

