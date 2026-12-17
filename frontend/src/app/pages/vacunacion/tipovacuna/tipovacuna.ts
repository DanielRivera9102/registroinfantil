import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { inject } from '@angular/core';
import { TipovacunaService } from '../../../services/vacunacion/tipovacuna';
import { TipovacunaCreate, TipovacunaModel } from '../../../models/tipovacuna';
import { signal } from '@angular/core';
import { computed } from '@angular/core';
import { Rol } from '../../../models/usuario';
import { AuthService } from '../../../services/accounts/auth';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatDividerModule } from '@angular/material/divider';
import { ListColumn } from '../../../shared/fury/list';
import { FuryCardModule } from '../../../shared/fury/card';
import { FuryListModule } from '../../../shared/fury/list';

@Component({
  imports: [FormsModule,MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule,
  FuryCardModule, FuryListModule, MatTableModule, MatDividerModule],
  selector: 'app-tipovacuna',
  styleUrl: './tipovacuna.css',
  templateUrl: './tipovacuna.html',
})
export class TipovacunaComponent {
  private tipovacunaservice = inject(TipovacunaService)
  private auth = inject(AuthService)
  tipovacunas = signal<TipovacunaModel[]>([]);
  error = signal<string | null>(null);
  vista = signal<'listar' | 'crear' | 'actualizar' | 'eliminar'>('listar');
  idSeleccionado: number | null = null;
  nombre = '';
  edad_recomendada_meses = 0;
  displayedColumns: string[] = ['id', 'nombre', 'edad_recomendada_meses'];
  filtro = signal('');
  columns: ListColumn[] = [
  { name: 'ID', property: 'id', visible: true },
  { name: 'Nombre', property: 'nombre', visible: true },
  { name: 'Edad recomendada en meses', property: 'edad_recomendada_meses', visible: true }];

  get visibleColumns(): string[] {
      return this.columns
        .filter(column => column.visible)
        .map(column => column.property!);
    }

    tipoVacunasFiltradas = computed(() => {
    const termino = this.filtro().trim().toLowerCase();
    const lista = this.tipovacunas();

    if (!termino) return lista;

    return lista.filter(tipovacuna => [
      tipovacuna.id,
      tipovacuna.nombre,
      tipovacuna.edad_recomendada_meses
    ].join(' ').toLowerCase().includes(termino));
  });

  onFilterChange(value: string): void {
    this.filtro.set(value);
  }


  esSupervisor = computed(
    () => this.auth.perfil()?.rol === Rol.SUPERVISOR
  );
  esPersonal = computed(
    () => this.auth.perfil()?.rol === Rol.PERSONAL_SALUD
  );
  esFamiliar = computed(
    () => this.auth.perfil()?.rol === Rol.FAMILIAR
  );

  cambiarVista(nuevaVista: 'listar' | 'crear' | 'actualizar' | 'eliminar') {
    this.error.set(null); // Limpia errores anteriores al cambiar de pestaña
    this.vista.set(nuevaVista);
    if (nuevaVista === 'listar') {
      this.mostraTipoVacuna();
    }
    if (nuevaVista === 'eliminar') {
      this.mostraTipoVacuna();
    }   
    if (nuevaVista === 'actualizar') {
      this.mostraTipoVacuna();
    }
  }

    mostraTipoVacuna() {
        this.tipovacunaservice.getAll().subscribe({
        next: (data) =>{ this.tipovacunas.set(data)},
        error: (err) => {console.error('Error al cargar vacunas:', err)
          this.error.set('Error al cargar localidades')}
    });
  }
  
  crearTipoVacuna() {

    const payload: TipovacunaCreate = {
        nombre: this.nombre,
        edad_recomendada_meses: this.edad_recomendada_meses,
    }
    this.tipovacunaservice.create(payload).subscribe({
      next: () => {
        this.limpiarFormulario();
        this.cambiarVista('listar'); 
      },
      error: () => this.error.set('Error al crear la localidad')
    });
  }

  actualizarTipoVacuna() {
    if (!this.idSeleccionado) return;

    const payload: Partial<TipovacunaCreate> = {};

  if (this.nombre?.trim()) {
    payload.nombre = this.nombre.trim();
  }
  if (this.edad_recomendada_meses > 0 ) {
    payload.edad_recomendada_meses = this.edad_recomendada_meses;
  }

  if (Object.keys(payload).length === 0) return;
    this.tipovacunaservice.update(this.idSeleccionado, payload).subscribe({
      next: () => {
        this.limpiarFormulario();
        this.cambiarVista('listar');
      },
      error: () => this.error.set('Error al actualizar la localidad')
    });
  }

  eliminarTipoVacuna() {
    if (!this.idSeleccionado) return;
    this.tipovacunaservice.delete(this.idSeleccionado).subscribe({
      next: () => {
        this.idSeleccionado = null;
        this.cambiarVista('listar');
      },
      error: () => this.error.set('Error al eliminar la localidad')
    });
  }

  private limpiarFormulario() {
    this.idSeleccionado = null;
    this.nombre = '';
    this.edad_recomendada_meses = 0;
  }

}
