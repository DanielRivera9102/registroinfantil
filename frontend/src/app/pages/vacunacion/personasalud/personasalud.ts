import { Component, inject, signal, computed } from '@angular/core';
import { PersonalsaludService } from '../../../services/vacunacion/personalsalud';
import { PersonalsaludCreate, PersonalsaludModel } from '../../../models/personalsalud';
import { LocalidadService } from '../../../services/vacunacion/localidad';
import { LocalidadModel } from '../../../models/localidad';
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
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { mensajeError } from '../../../shared/errores/errorerhttp';
import { erroreshtml } from '../../../shared/errores/erroreshtml';

@Component({
  imports: [ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, FuryCardModule,
    FuryListModule, MatTableModule, MatDividerModule],
  selector: 'app-personasalud',
  styleUrl: './personasalud.css',
  templateUrl: './personasalud.html',
})
export class PersonasaludComponent {
  private fb = inject(FormBuilder)
  private PersonalSaludService = inject(PersonalsaludService)
  private LocalidadService = inject(LocalidadService)
  private auth = inject(AuthService)

  personal = signal<PersonalsaludModel[]>([]);
  localidades = signal<LocalidadModel[]>([]);
  error = signal<string | null>(null);
  personalSeleccionado = signal<PersonalsaludModel | null>(null);
  vista = signal<'listar' | 'crear' | 'actualizar' | 'eliminar'>('listar');
  guardando = signal(false);

  filtro = signal('');
  columns: ListColumn[] = [
    { name: 'ID', property: 'id', visible: true },
    { name: 'Nombre', property: 'nombre', visible: true },
    { name: 'Profesion', property: 'profesion', visible: true },
    { name: 'Localidad', property: 'localidad_nombre', visible: true }];

  formCrear = this.fb.nonNullable.group({
    nombre: ['' as string, [Validators.required, Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]{1,150}$/)]],
    profesion: ['' as string, [Validators.required, Validators.maxLength(50)]],
    localidad: [null as number | null, Validators.required],
  });

  formActualizar = this.fb.nonNullable.group({
    id: [null as number | null, Validators.required],
    nombre: [null as string | null, Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]{1,150}$/)],
    profesion: [null as string | null, Validators.maxLength(50)],
    localidad: [null as number | null],
  });

  formEliminar = this.fb.nonNullable.group({
    id: [null as number | null, Validators.required],
  });

  private mensajeDeError(err: HttpErrorResponse, porDefecto: string) {
    return mensajeError(err, porDefecto)
  }

  private controlError(error: string, formulario: FormGroup) {
    const control = formulario.get(error);
    return erroreshtml(control)
  }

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

  esSupervisor = computed(() => this.auth.perfil()?.rol === Rol.SUPERVISOR);
  esPersonal = computed(() => this.auth.perfil()?.rol === Rol.PERSONAL_SALUD);
  esFamiliar = computed(() => this.auth.perfil()?.rol === Rol.FAMILIAR);

  cambiarVista(nuevaVista: 'listar' | 'crear' | 'actualizar' | 'eliminar') {
    this.error.set(null);
    this.limpiarFormulario()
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
      next: (data) => { this.localidades.set(data) },
      error: (err) => { this.error.set(this.mensajeDeError(err, 'Error al cargar')) }
    });
  }

  mostrarPersonalSalud() {
    this.PersonalSaludService.getAll().subscribe({
      next: (data) => { this.personal.set(data) },
      error: (err) => { this.error.set(this.mensajeDeError(err, 'Error al cargar')) }
    });
  }

  cargarPersonal() {
    const id = this.formActualizar.controls.id.value;
    if (!id) return;

    this.personalSeleccionado.set(null);
    this.PersonalSaludService.get(id).subscribe({
      next: (p) => {
        if (this.formActualizar.controls.id.value !== id) return;
        this.personalSeleccionado.set(p);
        this.formActualizar.patchValue({
          id: p.id,
          nombre: p.nombre,
          profesion: p.profesion,
          localidad: p.localidad,
        });
      },
      error: (err) => {
        console.error(err);
        this.error.set(this.mensajeDeError(err, 'Error al cargar'));
      }
    });
  }

  crearPersonalSalud() {
    if (this.formCrear.invalid) {
      this.formCrear.markAllAsTouched();
      return;
    }

    const { nombre, profesion, localidad } = this.formCrear.getRawValue();
    const payload: PersonalsaludCreate = { nombre: nombre!, profesion: profesion!, localidad: localidad! };
    this.guardando.set(true)
    this.PersonalSaludService.create(payload).pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: () => {
        this.limpiarFormulario();
        this.cambiarVista('listar');
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(this.mensajeDeError(err, 'Error al crear'))
      }
    });
  }

  actualizarPersonalSalud() {
    if (this.formActualizar.invalid) {
      this.formActualizar.markAllAsTouched();
      return;
    }

    const { id, localidad, profesion, nombre } = this.formActualizar.getRawValue();
    const original = this.personalSeleccionado();

    if (!original || original.id !== id) {
      this.error.set('Espere a que se cargue la vacuna seleccionada');
      return;
    }
    if (id === original.id && localidad === original.localidad && profesion === original.profesion && nombre === original.nombre) {
      this.error.set('No hay cambios para actualizar');
      return;
    }

    const payload: Partial<PersonalsaludCreate> = { nombre: nombre!, profesion: profesion!, localidad: localidad! };

    if (Object.keys(payload).length === 0) return;
    this.guardando.set(true)
    this.PersonalSaludService.update(id, payload).pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: () => {
        this.cambiarVista('listar');
      },
      error: (err) => { this.error.set(this.mensajeDeError(err, 'Error al actualizar')) }
    });
  }

  eliminarPersonalSalud() {
    if (this.formEliminar.invalid) {
      this.formEliminar.markAllAsTouched();
      return;
    }

    const { id } = this.formEliminar.getRawValue()
    this.guardando.set(true)
    this.PersonalSaludService.delete(id!).pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: () => {
        this.cambiarVista('listar');
      },
      error: (err) => { this.error.set(this.mensajeDeError(err, 'Error al eliminar')) }
    });
  }

  private limpiarFormulario() {
    this.formCrear.reset();
    this.formActualizar.reset();
    this.formEliminar.reset();
    this.personalSeleccionado.set(null);
  }


}
