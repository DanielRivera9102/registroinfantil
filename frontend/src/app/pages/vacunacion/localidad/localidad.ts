import { Component, inject, signal, computed } from '@angular/core';
import { LocalidadService } from '../../../services/vacunacion/localidad';
import { LocalidadCreate, LocalidadModel } from '../../../models/localidad';
import { FormBuilder, Validators, ReactiveFormsModule, FormGroup } from '@angular/forms';
import { AuthService } from '../../../services/accounts/auth';
import { Rol } from '../../../models/usuario';
import { finalize } from 'rxjs';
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
import { HttpErrorResponse } from '@angular/common/http';
import { mensajeError } from '../../../shared/errores/errorerhttp';
import { erroreshtml } from '../../../shared/errores/erroreshtml';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, FuryCardModule, FuryListModule,
    MatButtonModule, MatCheckboxModule, MatCardModule, MatTableModule, MatDividerModule],
  selector: 'app-localidad',
  styleUrl: './localidad.css',
  templateUrl: './localidad.html',
})
export class LocalidadComponent {
  private fb = inject(FormBuilder);
  private LocalidadService = inject(LocalidadService)
  private auth = inject(AuthService)


  localidades = signal<LocalidadModel[]>([]);
  error = signal<string | null>(null);
  vista = signal<'listar' | 'crear' | 'actualizar' | 'eliminar'>('listar');
  localidadSeleccionada = signal<LocalidadModel | null>(null);
  guardando = signal(false);

  formCrear = this.fb.nonNullable.group({
    nombre: ['' as string, [Validators.required, Validators.maxLength(70), Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]{1,70}$/)]],
    departamento: ['' as string, [Validators.required, Validators.maxLength(70), Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]{1,70}$/)]],
    municipio: ['' as string, [Validators.required, Validators.maxLength(70), Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]{1,70}$/)]],
  });

  formActualizar = this.fb.nonNullable.group({
    id: [null as number | null, Validators.required],
    nombre: [null as string | null, [Validators.maxLength(70), Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]{1,70}$/)]],
    departamento: [null as string | null, [Validators.maxLength(70), Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]{1,70}$/)]],
    municipio: [null as string | null, [Validators.maxLength(70), Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]{1,70}$/)]],
  });

  formEliminar = this.fb.nonNullable.group({
    id: [null as number | null, Validators.required],
  });

  filtro = signal('');
  columns: ListColumn[] = [
    { name: 'ID', property: 'id', visible: true },
    { name: 'Nombre', property: 'nombre', visible: true },
    { name: 'Municipio', property: 'municipio', visible: true },
    { name: 'Departamento', property: 'departamento', visible: true },];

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

  esSupervisor = computed(() => this.auth.perfil()?.rol === Rol.SUPERVISOR);
  esPersonal = computed(() => this.auth.perfil()?.rol === Rol.PERSONAL_SALUD);
  esFamiliar = computed(() => this.auth.perfil()?.rol === Rol.FAMILIAR);

  cambiarVista(nuevaVista: 'listar' | 'crear' | 'actualizar' | 'eliminar') {
    this.error.set(null);
    this.limpiarFormulario();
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
      next: (data) => { this.localidades.set(data) },
      error: (err: HttpErrorResponse) => {
        console.error('Error al cargar localidades:', err)
        this.error.set(this.mensajeDeError(err, 'Error al cargar'))
      }
    });
  }

  cargarLocalidad() {
    const id = this.formActualizar.controls.id.value;
    if (!id) return;

    this.LocalidadService.get(id).subscribe({
      next: (l) => {
        this.localidadSeleccionada.set(l);
        this.formActualizar.patchValue({
          id: l.id,
          nombre: l.nombre,
          municipio: l.municipio,
          departamento: l.departamento,
        });
      },
      error: (err: HttpErrorResponse) => {
        console.error(err);
        this.error.set(this.mensajeDeError(err, 'Error al cargar'));
      }
    });
  }

  crearLocalidad() {
    const { nombre, municipio, departamento } = this.formCrear.getRawValue()
    const payload: LocalidadCreate = {
      nombre: nombre!, municipio: municipio!, departamento: departamento!
    }
    if (this.formCrear.invalid) { this.formCrear.markAllAsTouched(); return; }
    this.guardando.set(true);
    this.LocalidadService.create(payload).pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: () => {
        this.cambiarVista('listar');
      },
      error: (err) => this.error.set(this.mensajeDeError(err, 'Error al crear'))
    });
  }

  actualizarLocalidad() {
    if (this.formActualizar.invalid) {
      this.formActualizar.markAllAsTouched();
      return;
    }

    const { id, nombre, municipio, departamento } = this.formActualizar.getRawValue();
    const original = this.localidadSeleccionada();

    if (!original || original.id !== id) {
      this.error.set('Espere a que se cargue la localidad seleccionada');
      return;
    }
    if (nombre === original.nombre && municipio === original.municipio && departamento === original.departamento) {
      this.error.set('No hay cambios para actualizar');
      return;
    }

    const payload: Partial<LocalidadCreate> = { nombre: nombre!, departamento: departamento!, municipio: municipio! };
    this.error.set(null);    
    if (Object.keys(payload).length === 0) return;
    this.guardando.set(true);
    this.LocalidadService.update(id!, payload).pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: () => {
        this.cambiarVista('listar');
      },
      error: (err) => this.error.set(this.mensajeDeError(err, 'Error al actualizar'))
    });
  }

  eliminarLocalidad() {
    if (this.formEliminar.invalid) {
      this.formEliminar.markAllAsTouched();
      return;
    }

    const { id } = this.formEliminar.getRawValue();
    this.guardando.set(true);
    this.LocalidadService.delete(id!).pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: () => {
        this.cambiarVista('listar');
      },
      error: (err) => this.error.set(this.mensajeDeError(err, 'Error al eliminar'))
    });
  }

  private limpiarFormulario() {
    this.formCrear.reset();
    this.formActualizar.reset();
    this.formEliminar.reset();
    this.localidadSeleccionada.set(null)
  }

}
