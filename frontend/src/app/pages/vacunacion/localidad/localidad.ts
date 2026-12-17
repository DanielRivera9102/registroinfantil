import { Component } from '@angular/core';
import { inject } from '@angular/core';
import { LocalidadService } from '../../../services/vacunacion/localidad';
import { LocalidadCreate, LocalidadModel } from '../../../models/localidad';
import { signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { computed } from '@angular/core';
import { AuthService } from '../../../services/accounts/auth';
import { Rol } from '../../../models/usuario';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatDividerModule } from '@angular/material/divider';
import { ListColumn } from '../../../shared/fury/list';
import { FuryCardModule } from '../../../shared/fury/card';
import { FuryListModule } from '../../../shared/fury/list';

@Component({
  imports: [FormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, FuryCardModule, FuryListModule,
    MatButtonModule,MatCheckboxModule,MatCardModule,MatTableModule, MatDividerModule],
  selector: 'app-localidad',
  styleUrl: './localidad.css',
  templateUrl: './localidad.html',
})
export class LocalidadComponent {
  private LocalidadService = inject(LocalidadService)
  private auth = inject(AuthService)
  localidades = signal<LocalidadModel[]>([]);
  error = signal<string | null>(null);
  vista = signal<'listar' | 'crear' | 'actualizar' | 'eliminar'>('listar');
  idSeleccionado: number | null = null;
  localidadSeleccionada = signal<LocalidadModel | null>(null);
  nombre = '';
  municipio = '';
  departamento = '';
  filtro = signal('');
  columns: ListColumn[] = [
  { name: 'ID', property: 'id', visible: true },
  { name: 'Nombre', property: 'nombre', visible: true },
  { name: 'Municipio', property: 'municipio', visible: true },
  { name: 'Departamento', property: 'departamento', visible: true },];

  get visibleColumns(): string[] {
      return this.columns
        .filter(column => column.visible)
        .map(column => column.property!);
    }

    localidadesFiltradas = computed(() => {
    const termino = this.filtro().trim().toLowerCase();
    const lista = this.localidades();

    if (!termino) return lista;

    return lista.filter(localidad => [
      localidad.id,
      localidad.nombre,
      localidad.departamento,
      localidad.municipio ?? ''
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
      this.mostrarLocalidades();
    }
    if (nuevaVista === 'eliminar') {
      this.mostrarLocalidades();
    }
    if (nuevaVista === 'actualizar') {
      this.mostrarLocalidades();
    }
  }

    mostrarLocalidades() {
        this.LocalidadService.getAll().subscribe({
        next: (data) =>{ this.localidades.set(data)},
        error: (err) => {console.error('Error al cargar vacunas:', err)
          this.error.set('Error al cargar localidades')}
    });
  }

  cargarLocalidad() {
    if (!this.idSeleccionado) return;

    this.LocalidadService.get(this.idSeleccionado).subscribe({
      next: (l) => {
        this.localidadSeleccionada.set(l);

        this.nombre = l.nombre;
        this.departamento = l.departamento;
        this.municipio = l.municipio;
      },
      error: (err) => {
        console.error(err);
        this.error.set(JSON.stringify(err.error));
      }
    });
  }  

  crearLocalidad() {
    const payload: LocalidadCreate = {
        nombre: this.nombre,
        municipio: this.municipio,
        departamento: this.departamento
    }
    this.LocalidadService.create(payload).subscribe({
      next: () => {
        this.limpiarFormulario();
        this.cambiarVista('listar'); 
      },
      error: () => this.error.set('Error al crear la localidad')
    });
  }

  actualizarLocalidad() {
    if (!this.idSeleccionado) return;
    if (!this.localidadSeleccionada()) return
    let l = this.localidadSeleccionada()
    const payload: Partial<LocalidadCreate> = {};

  if (this.nombre?.trim() && this.nombre !== l?.nombre) {
    payload.nombre = this.nombre.trim();
  }
  if (this.municipio?.trim() && this.municipio !== l?.municipio) {
    payload.municipio = this.municipio.trim();
  }
  if (this.departamento?.trim() && this.departamento !== l?.departamento) {
    payload.departamento = this.departamento.trim();
  }

  if (Object.keys(payload).length === 0) return;
    this.LocalidadService.update(this.idSeleccionado, payload).subscribe({
      next: () => {
        this.limpiarFormulario();
        this.cambiarVista('listar');
      },
      error: () => this.error.set('Error al actualizar la localidad')
    });
  }

  eliminarLocalidad() {
    if (!this.idSeleccionado) return;
    this.LocalidadService.delete(this.idSeleccionado).subscribe({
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
    this.municipio = '';
    this.departamento = '';
  }
}
