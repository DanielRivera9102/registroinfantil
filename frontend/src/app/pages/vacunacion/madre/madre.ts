import { Component } from '@angular/core';
import { MadreService } from '../../../services/vacunacion/madre';
import { inject } from '@angular/core';
import { signal } from '@angular/core';
import { MadreModel, MadreCreate } from '../../../models/madre';
import { LocalidadModel } from '../../../models/localidad';
import { LocalidadService } from '../../../services/vacunacion/localidad';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../services/accounts/auth';
import { Rol } from '../../../models/usuario';
import { computed } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatCard, MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatDivider } from '@angular/material/divider';


@Component({
  imports: [FormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatCheckboxModule,
    MatCardModule, MatTableModule, MatDivider
  ],
  selector: 'app-madre',
  styleUrl: './madre.css',
  templateUrl: './madre.html',
})

export class MadreComponent {
  private MadreService = inject(MadreService)
  private LocalidadService = inject(LocalidadService)
  madres = signal<MadreModel[]>([]);
  localidades = signal<LocalidadModel[]>([]);
  error = signal<string | null>(null);
  vista = signal<'listar' | 'crear' | 'actualizar' | 'eliminar'>('listar');
  idSeleccionado: number | null = null;
  nombre = '';
  cui = '';
  telefono = '';
  fecha_nacimiento = '';
  localidad = 0;
  private auth = inject(AuthService)
  rol = this.auth.perfil
  displayedColumns: string[] = ['id','nombre','cui','fecha_nacimiento','localidad_nombre'];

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
      this.mostrarMadres();
    }
    if (nuevaVista === 'eliminar') {
      this.mostrarMadres();
    }
    if (nuevaVista === 'actualizar') {
      this.mostrarMadres();
    }
    if (nuevaVista === 'crear') {
      this.mostrarLocalidades()
    }
  }

    mostrarLocalidades() {
        this.LocalidadService.getAll().subscribe({
        next: (data) =>{ this.localidades.set(data)},
        error: (err) => {console.error('Error al cargar vacunas:', err)
          this.error.set('Error al cargar localidades')}
    });
  }

    mostrarMadres() {
        this.MadreService.getAll().subscribe({
        next: (data) =>{ this.madres.set(data)},
        error: (err) => {console.error('Error al cargar vacunas:', err)
          this.error.set('Error al cargar familiares')}
    });
  }

  crearMadre() {
    const perfil = this.auth.perfil()
    if(!perfil) return
    let localidad: number;
    if (perfil.rol === Rol.SUPERVISOR) {
      localidad = this.localidad; 
    } else {
      if (!perfil.personal_localidad_id) return;
      localidad = perfil.personal_localidad_id;
    }
    const payload: MadreCreate = {
      nombre: this.nombre,      
      cui: this.cui,
      fecha_nacimiento: this.fecha_nacimiento,
      telefono: this.telefono,
      localidad: localidad,
  };
    this.MadreService.create(payload).subscribe({
      next: () => {
        this.limpiarFormulario();
        this.cambiarVista('listar'); 
      },
      error: (err) => this.error.set(JSON.stringify(err.error))
    });
  }

  actualizarMadre() {
    if (!this.idSeleccionado) return;

    const payload: Partial<MadreCreate> = {};

  if (this.nombre?.trim()) {
    payload.nombre = this.nombre.trim();
  }
  if (this.telefono?.trim()) {
    payload.telefono = this.telefono.trim();
  }
  if (this.cui?.trim()) {
    payload.cui = this.cui.trim();
  }
  if (this.fecha_nacimiento?.trim()) {
    payload.fecha_nacimiento = this.fecha_nacimiento.trim();
  }

  if (Object.keys(payload).length === 0) return;
    this.MadreService.update(this.idSeleccionado, payload).subscribe({
      next: () => {
        this.limpiarFormulario();
        this.cambiarVista('listar');
      },
      error: () => this.error.set('Error al actualizar al familiar')
    });
  }

  eliminarMadre() {
    if (!this.idSeleccionado) return;
    this.MadreService.delete(this.idSeleccionado).subscribe({
      next: () => {
        this.idSeleccionado = null;
        this.cambiarVista('listar');
      },
      error: () => this.error.set('Error al eliminar al familiar')
    });
  }

  private limpiarFormulario() {
    this.idSeleccionado = null;
    this.nombre = '';
    this.cui = '';
    this.telefono = '';
    this.fecha_nacimiento = '';
    this.localidad = 0;
  }
}
