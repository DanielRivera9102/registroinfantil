import { Component } from '@angular/core';
import { inject } from '@angular/core';
import { PersonalsaludService } from '../../../services/vacunacion/personalsalud';
import { PersonalsaludCreate,PersonalsaludModel } from '../../../models/personalsalud';
import { LocalidadService } from '../../../services/vacunacion/localidad';
import { LocalidadModel } from '../../../models/localidad';
import { signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { computed } from '@angular/core';
import { AuthService } from '../../../services/accounts/auth';
import { Rol } from '../../../models/usuario';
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
  imports: [FormsModule,MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, FuryCardModule,
    FuryListModule, MatTableModule, MatDividerModule],
  selector: 'app-personasalud',
  styleUrl: './personasalud.css',
  templateUrl: './personasalud.html',
})
export class PersonasaludComponent {
  private PersonalSaludService = inject(PersonalsaludService)
  private LocalidadService = inject(LocalidadService)
  private auth = inject(AuthService)
  personal = signal<PersonalsaludModel[]>([]);
  localidades = signal<LocalidadModel[]>([]);
  error = signal<string | null>(null);
  vista = signal<'listar' | 'crear' | 'actualizar' | 'eliminar'>('listar');
  idSeleccionado: number | null = null;
  nombre = '';
  profesion = '';
  localidad = 0;
  displayedColumns: string[] = ['id', 'nombre', 'profesion', 'localidad_nombre'];
  filtro = signal('');
  columns: ListColumn[] = [
  { name: 'ID', property: 'id', visible: true },
  { name: 'Nombre', property: 'nombre', visible: true },
  { name: 'Profeison', property: 'profesion', visible: true },
  { name: 'Localidad', property: 'localidad_nombre', visible: true }];

  get visibleColumns(): string[] {
      return this.columns
        .filter(column => column.visible)
        .map(column => column.property!);
    }

    personalFiltrados = computed(() => {
    const termino = this.filtro().trim().toLowerCase();
    const lista = this.personal();

    if (!termino) return lista;

    return lista.filter(personal => [
      personal.id,
      personal.nombre,
      personal.localidad_nombre,
      personal.profesion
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
    if (nuevaVista === 'crear') {
      this.mostrarLocalidades()
    }
    if (nuevaVista === 'eliminar') {
      this.mostrarPersonalSalud()
    }
    if (nuevaVista === 'actualizar') {
      this.mostrarLocalidades()
      this.mostrarPersonalSalud()
    }
    if (nuevaVista === 'listar') {
      this.mostrarPersonalSalud()
    }
  }

  mostrarLocalidades() {
        this.LocalidadService.getAll().subscribe({
        next: (data) =>{ this.localidades.set(data)},
        error: (err) => {console.error('Error al cargar vacunas:', err)
          this.error.set('Error al cargar localidades')}
    });
  }

  mostrarPersonalSalud() {
        this.PersonalSaludService.getAll().subscribe({
        next: (data) =>{ this.personal.set(data)},
        error: (err) => {console.error('Error al cargar vacunas:', err)
          this.error.set('Error al cargar localidades')}
    });
  }

  crearPersonalSalud() {
    const payload : PersonalsaludCreate = {
      nombre : this.nombre,
      profesion : this.profesion,
      localidad : this.localidad
    }

        this.PersonalSaludService.create(payload).subscribe({
        next: () =>{this.limpiarFormulario();
          this.cambiarVista('listar');
        },
        error: (err) => {console.error('Error al cargar vacunas:', err)
          this.error.set('Error al cargar localidades')}
    });
  }

    actualizarPersonalSalud() {
    if(!this.idSeleccionado) return;
    const payload : Partial<PersonalsaludCreate> = {
    }
      if (this.nombre?.trim()) {
        payload.nombre = this.nombre.trim()
      }
      if (this.profesion?.trim()) {
        payload.profesion = this.profesion.trim();
      }
      if (this.localidad) {
        payload.localidad = this.localidad;
      }

    if (Object.keys(payload).length === 0) return;
        this.PersonalSaludService.update(this.idSeleccionado ,payload).subscribe({
        next: () =>{this.limpiarFormulario();
          this.cambiarVista('listar');
        },
        error: (err) => {console.error('Error al cargar vacunas:', err)
          this.error.set('Error al cargar localidades')}
    });
  }

  eliminarPersonalSalud() {
    if(!this.idSeleccionado) return;
        this.PersonalSaludService.delete(this.idSeleccionado).subscribe({
        next: () =>{ this.limpiarFormulario();
          this.cambiarVista('listar');
        },
        error: (err) => {console.error('Error al cargar vacunas:', err)
          this.error.set('Error al cargar localidades')}
    });
  }
  
    private limpiarFormulario() {
    this.idSeleccionado = null;
    this.nombre = '';
    this.profesion = '';
    this.localidad = 0;
  }
}
