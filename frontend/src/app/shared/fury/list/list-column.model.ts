/**
 * Metadatos mínimos que FuryList necesita para construir el menú de columnas.
 * `property` debe coincidir con el matColumnDef correspondiente.
 */
export interface ListColumn {
  name: string;
  property: string;
  visible: boolean;
}
