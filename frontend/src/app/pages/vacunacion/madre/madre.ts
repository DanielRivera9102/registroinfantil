import { Component, signal, inject, computed } from '@angular/core';
import { MadreService } from '../../../services/vacunacion/madre';
import { MadreModel, MadreCreate } from '../../../models/madre';
import { LocalidadModel } from '../../../models/localidad';
import { LocalidadService } from '../../../services/vacunacion/localidad';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../../services/accounts/auth';
import { Rol } from '../../../models/usuario';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatDivider } from '@angular/material/divider';
import { ListColumn } from '../../../shared/fury/list';
import { FuryCardModule } from '../../../shared/fury/card';
import { ReactiveFormsModule } from '@angular/forms';
import { FuryListModule } from '../../../shared/fury/list';
import { finalize } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { mensajeError } from '../../../shared/errores/errorerhttp';
import { erroreshtml } from '../../../shared/errores/erroreshtml';
import { fechaNoFutura } from '../../../shared/validadores/fechas';

@Component({
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatCheckboxModule,
    FuryCardModule, FuryListModule, MatCardModule, MatTableModule, MatDivider
  ],
  selector: 'app-madre',
  styleUrl: './madre.css',
  templateUrl: './madre.html',
})

export class MadreComponent {
  private MadreService = inject(MadreService)
  private LocalidadService = inject(LocalidadService)
  private fb = inject(FormBuilder)
  private auth = inject(AuthService)

  madres = signal<MadreModel[]>([]);
  localidades = signal<LocalidadModel[]>([]);
  error = signal<string | null>(null);
  vista = signal<'listar' | 'crear' | 'actualizar' | 'eliminar'>('listar');
  madreSeleccionada = signal<MadreModel | null>(null);
  guardando = signal(false)
  rol = this.auth.perfil

  filtro = signal('');
  columns: ListColumn[] = [
    { name: 'ID', property: 'id', visible: true },
    { name: 'Nombre', property: 'nombre', visible: true },
    { name: 'Cui', property: 'cui', visible: true },
    { name: 'Telefono', property: 'telefono', visible: true },
    { name: 'Fecha de nacimiento', property: 'fecha_nacimiento', visible: true },
    { name: 'Localidad', property: 'localidad_nombre', visible: true }];

  formCrear = this.fb.nonNullable.group({
    nombre: [null as string | null, [Validators.required, Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]{1,200}$/), Validators.maxLength(200)]],
    cui: [null as string | null, [Validators.required, Validators.maxLength(13), Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ0-9]{1,13}$/)]],
    telefono: [null as string | null, Validators.maxLength(8)],
    fecha: [null as string | null, [Validators.required, fechaNoFutura]],
    localidad: [null as number | null, Validators.required],
  });

  formActualizar = this.fb.nonNullable.group({
    id: [null as number | null, Validators.required],
    nombre: [null as string | null, [Validators.maxLength(200), Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]{1,200}$/)]],
    cui: [null as string | null, [Validators.maxLength(13), Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ0-9]{1,13}$/)]],
    telefono: [null as string | null, Validators.maxLength(8)],
    fecha: [null as string | null, fechaNoFutura],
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

  madresFiltradas = computed(() => {
    const termino = this.filtro().trim().toLowerCase();
    const lista = this.madres();

    if (!termino) return lista;

    return lista.filter(madre => [
      madre.id,
      madre.nombre,
      madre.cui,
      madre.localidad_nombre,
      madre.telefono,
      madre.fecha_nacimiento
    ].join(' ').toLowerCase().includes(termino));
  });

  cargarMadre() {
    const id = this.formActualizar.controls.id.value;
    if (!id) return;
    this.MadreService.get(id).subscribe({
      next: (m) => {
        if (this.formActualizar.controls.id.value !== id) return;
        this.madreSeleccionada.set(m);
        this.formActualizar.patchValue({
          id: m.id,
          nombre: m.nombre,
          fecha: m.fecha_nacimiento,
          localidad: m.localidad,
          telefono: m.telefono ?? "",
          cui: m.cui
        });
      },
      error: (err) => {
        this.error.set(this.mensajeDeError(err, 'Error al cargar'));
      }
    });
  }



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
    this.error.set(null);
    this.limpiarFormulario()
    this.vista.set(nuevaVista);
    if (nuevaVista === 'listar') {
      this.mostrarMadres();
    }
    if (nuevaVista === 'eliminar') {
      this.mostrarMadres();
    }
    if (nuevaVista === 'actualizar') {
      this.mostrarMadres();
      this.mostrarLocalidades()
    }
    if (nuevaVista === 'crear') {
      this.mostrarLocalidades()
    }
  }

  mostrarLocalidades() {
    this.LocalidadService.getAll().subscribe({
      next: (data) => { this.localidades.set(data) },
      error: (err) => {
        console.error('Error al cargar vacunas:', err)
        this.error.set(this.mensajeDeError(err, 'Error al cargar'))
      }
    });
  }

  mostrarMadres() {
    this.MadreService.getAll().subscribe({
      next: (data) => { this.madres.set(data) },
      error: (err) => {
        console.error('Error al cargar vacunas:', err)
        this.error.set(this.mensajeDeError(err, 'Error al cargar'))
      }
    });
  }

  crearMadre() {
    const perfil = this.auth.perfil();
    if (!perfil) return;

    let localidad: number | null = null;
    if (perfil.rol === Rol.SUPERVISOR) {
      localidad = this.formCrear.controls.localidad.value;
    } else if (perfil.rol === Rol.PERSONAL_SALUD) {
      localidad = perfil.personal_localidad_id ?? null;
      if (!localidad) {
        this.error.set('Su perfil de personal de salud no tiene localidad asignada.');
        return;
      }
      this.formCrear.controls.localidad.setValue(localidad, { emitEvent: false });
    } else {
      this.error.set('No tiene permisos para registrar madres.');
      return;
    }

    if (this.formCrear.invalid || !localidad) {
      this.formCrear.markAllAsTouched();
      return;
    }

    const { nombre, cui, telefono, fecha } = this.formCrear.getRawValue();
    const payload: MadreCreate = {
      nombre: nombre!.trim(),
      cui: cui!.trim(),
      localidad,
      telefono: telefono ?? '',
      fecha_nacimiento: fecha!,
    };

    this.guardando.set(true);
    this.MadreService.create(payload)
      .pipe(finalize(() => this.guardando.set(false)))
      .subscribe({
        next: () => this.cambiarVista('listar'),
        error: (err: HttpErrorResponse) =>
          this.error.set(this.mensajeDeError(err, 'Error al crear madre')),
      });
  }

  actualizarMadre() {
    if (this.formActualizar.invalid) {
      this.formActualizar.markAllAsTouched();
      return;
    }

    const { id, localidad, telefono, nombre, fecha, cui } = this.formActualizar.getRawValue();
    const original = this.madreSeleccionada();

    if (!original || original.id !== id) {
      this.error.set('Espere a que se cargue la madre seleccionada');
      return;
    }
    if (id === original.id && localidad === original.localidad && nombre === original.nombre && fecha === original.fecha_nacimiento &&
      (telefono ?? '').trim() === (original.telefono ?? '') && original.cui === cui
    ) {
      this.error.set('No hay cambios para actualizar');
      return;
    }
    const payload: Partial<MadreCreate> = { nombre: nombre!, localidad: localidad!, fecha_nacimiento: fecha!, cui: cui!, telefono: telefono ?? "" };

    if (Object.keys(payload).length === 0) return;
    this.guardando.set(true)
    this.MadreService.update(id!, payload).pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: () => {
        this.cambiarVista('listar');
      },
      error: (err: HttpErrorResponse) => this.error.set(this.mensajeDeError(err, 'Error al actualizar'))
    });
  }

  eliminarMadre() {
    if (this.formEliminar.invalid) {
      this.formEliminar.markAllAsTouched();
      return;
    }

    const { id } = this.formEliminar.getRawValue();
    this.guardando.set(true)
    this.MadreService.delete(id!).pipe(finalize(() => this.guardando.set(false))).subscribe({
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
    this.madreSeleccionada.set(null);
  }

}
