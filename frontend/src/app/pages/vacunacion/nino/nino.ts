import { Component, signal, inject, computed } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NinoModel, NinoCreate } from '../../../models/nino';
import { NinoService } from '../../../services/vacunacion/nino';
import { MadreModel } from '../../../models/madre';
import { MadreService } from '../../../services/vacunacion/madre';
import { LocalidadService } from '../../../services/vacunacion/localidad';
import { LocalidadModel } from '../../../models/localidad';
import { Rol } from '../../../models/usuario';
import { AuthService } from '../../../services/accounts/auth';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatDividerModule } from '@angular/material/divider';
import { FuryCardModule } from '../../../shared/fury/card';
import { FuryListModule, ListColumn } from '../../../shared/fury/list';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { fechaNoFutura } from '../../../shared/validadores/fechas';
import { mensajeError } from '../../../shared/errores/errorerhttp';
import { erroreshtml } from '../../../shared/errores/erroreshtml';

@Component({
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, FuryCardModule, FuryListModule,
    MatCheckboxModule, MatCardModule, MatTableModule, MatDividerModule
  ],
  selector: 'app-nino',
  styleUrl: './nino.css',
  templateUrl: './nino.html',
})
export class NinoComponent {
  private ninoService = inject(NinoService);
  private madreService = inject(MadreService);
  private localidadService = inject(LocalidadService);
  private auth = inject(AuthService);
  private fb = inject(FormBuilder);

  ninos = signal<NinoModel[]>([]);
  madres = signal<MadreModel[]>([]);
  localidades = signal<LocalidadModel[]>([]);
  error = signal<string | null>(null);
  vista = signal<'listar' | 'crear' | 'actualizar' | 'eliminar'>('listar');
  ninoSeleccionado = signal<NinoModel | null>(null);
  guardando = signal(false);

  filtro = signal('');
  columns: ListColumn[] = [
    { name: 'ID', property: 'id', visible: true },
    { name: 'Nombre', property: 'nombre', visible: true },
    { name: 'Apellido', property: 'apellido', visible: true },
    { name: 'CUI', property: 'cui', visible: true },
    { name: 'Sexo', property: 'sexo', visible: true },
    { name: 'Fecha de nacimiento', property: 'fecha_nacimiento', visible: true },
    { name: 'Localidad', property: 'localidad', visible: true },
    { name: 'Madre', property: 'madre', visible: true },
    { name: 'Esquema al día', property: 'esquema', visible: true },
    { name: 'Vacunas pendientes', property: 'vacunas', visible: true }
  ];

  formCrear = this.fb.nonNullable.group({
    nombre: [null as string | null, [Validators.required, Validators.maxLength(50), Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]{1,50}$/)]],
    apellido: [null as string | null, [Validators.required, Validators.maxLength(50), Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]{1,50}$/)]],
    cui: [null as string | null, [Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ0-9]{1,13}$/), Validators.maxLength(13)]],
    sexo: [null as string | null, [Validators.required, Validators.maxLength(20)]],
    fecha_nacimiento: [null as string | null, [Validators.required, fechaNoFutura]],
    localidad: [null as number | null, Validators.required],
    madre: [null as number | null, Validators.required],
  });

  formActualizar = this.fb.nonNullable.group({
    id: [null as number | null, Validators.required],
    nombre: [null as string | null, [Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]{1,50}$/), Validators.required, Validators.maxLength(50)]],
    apellido: [null as string | null, [Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]{1,50}$/), Validators.required, Validators.maxLength(50)]],
    cui: [null as string | null, [Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ0-9]{1,13}$/), Validators.maxLength(50)]],
    sexo: [null as string | null, Validators.maxLength(20)],
    fecha_nacimiento: [null as string | null, fechaNoFutura],
    localidad: [null as number | null],
    madre: [null as number | null],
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

  ninosFiltrados = computed(() => {
    const termino = this.filtro().trim().toLowerCase();
    const lista = this.ninos();

    if (!termino) return lista;

    return lista.filter(nino => [
      nino.id,
      nino.nombre,
      nino.apellido,
      nino.cui ?? '',
      nino.sexo,
      nino.fecha_nacimiento,
      nino.localidad_nombre,
      nino.madre_nombre,
      nino.esquema_al_dia?.esquema_completo ? 'Si' : 'No',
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

    if (nuevaVista === 'listar' || nuevaVista === 'eliminar') {
      this.mostrarNinos();
    }
    if (nuevaVista === 'actualizar') {
      this.mostrarNinos();
      this.mostrarMadres();
      if (this.esSupervisor()) {
        this.mostrarLocalidades();
      }
    }
    if (nuevaVista === 'crear') {
      this.mostrarMadres();
      if (this.esSupervisor()) {
        this.mostrarLocalidades();
      }
      else if (this.esPersonal()) {
        const localidad = this.auth.perfil()?.personal_localidad_id;
        if (localidad != null) {
          this.formCrear.controls.localidad.setValue(localidad);
        }
      }
    }
  }

  cargarNino() {
    const id = this.formActualizar.controls.id.value;
    if (!id) return;

    this.ninoSeleccionado.set(null);
    this.ninoService.get(id).subscribe({
      next: (n) => {
        if (this.formActualizar.controls.id.value !== id) return;
        this.ninoSeleccionado.set(n);
        this.formActualizar.patchValue({
          nombre: n.nombre,
          apellido: n.apellido,
          sexo: n.sexo,
          cui: n.cui ?? null,
          fecha_nacimiento: n.fecha_nacimiento,
          localidad: n.localidad,
          madre: n.madre
        });
      },
      error: (err) => {
        console.error(err);
        this.error.set(this.mensajeDeError(err, 'Error al cargar el registro'));
      }
    });
  }

  mostrarNinos() {
    this.ninoService.getAll().subscribe({
      next: (data) => this.ninos.set(data),
      error: (err) => this.error.set(this.mensajeDeError(err, 'Error al cargar los niños'))
    });
  }

  mostrarMadres() {
    this.madreService.getAll().subscribe({
      next: (data) => this.madres.set(data),
      error: (err) => this.error.set(this.mensajeDeError(err, 'Error al cargar las madres'))
    });
  }

  mostrarLocalidades() {
    this.localidadService.getAll().subscribe({
      next: (data) => this.localidades.set(data),
      error: (err) => this.error.set(this.mensajeDeError(err, 'Error al cargar las localidades'))
    });
  }

  crearNino() {
    this.error.set(null);
    const perfil = this.auth.perfil();
    if (!perfil) return;

    let localidad: number | null = null;
    if (perfil.rol === Rol.SUPERVISOR) {
      localidad = this.formCrear.controls.localidad.value;
      if (!localidad) {
        this.formCrear.controls.localidad.setErrors({ required: true });
      }
    } else if (perfil.rol === Rol.PERSONAL_SALUD) {
      localidad = perfil.personal_localidad_id ?? null;
      if (!localidad) {
        this.error.set('Su perfil de personal de salud no tiene localidad asignada.');
        return;
      }
      this.formCrear.controls.localidad.setValue(localidad, { emitEvent: false });
    } else {
      this.error.set('No tiene permisos para registrar niños.');
      return;
    }

    if (this.formCrear.invalid || !localidad) {
      this.formCrear.markAllAsTouched();
      return;
    }

    const { nombre, apellido, cui, fecha_nacimiento, sexo, madre } = this.formCrear.getRawValue();
    const payload: NinoCreate = {
      nombre: nombre!,
      apellido: apellido!,
      cui: cui!,
      fecha_nacimiento: fecha_nacimiento!,
      sexo: sexo!,
      localidad,
      madre: madre!
    };

    this.guardando.set(true);
    this.ninoService.create(payload).pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: () => this.cambiarVista('listar'),
      error: (err: HttpErrorResponse) => this.error.set(this.mensajeDeError(err, 'Error al crear el registro'))
    });
  }

  actualizarNino() {
    this.error.set(null);
    if (this.formActualizar.invalid) {
      this.formActualizar.markAllAsTouched();
      return;
    }

    const { id, localidad, cui, apellido, sexo, nombre, fecha_nacimiento, madre } = this.formActualizar.getRawValue();
    const original = this.ninoSeleccionado();

    if (!original || original.id !== id) {
      this.error.set('Espere a que se cargue el registro seleccionado');
      return;
    }

    const cuiNormalizado = cui?.trim() || null;
    const originalCuiNormalizado = original.cui?.trim() || null;
    const localidadFinal = this.esSupervisor() ? localidad : original.localidad;

    if (
      localidadFinal === original.localidad &&
      cuiNormalizado === originalCuiNormalizado &&
      nombre === original.nombre &&
      sexo === original.sexo &&
      apellido === original.apellido &&
      fecha_nacimiento === original.fecha_nacimiento &&
      madre === original.madre
    ) {
      this.error.set('No hay cambios para actualizar');
      return;
    }

    const payload: Partial<NinoCreate> = {
      nombre: nombre!,
      apellido: apellido!,
      cui: cuiNormalizado!,
      fecha_nacimiento: fecha_nacimiento!,
      sexo: sexo!,
      localidad: localidadFinal!,
      madre: madre!
    };

    this.guardando.set(true);
    this.ninoService.update(id!, payload).pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: () => this.cambiarVista('listar'),
      error: (err) => this.error.set(this.mensajeDeError(err, 'Error al actualizar el registro'))
    });
  }

  eliminarNino() {
    this.error.set(null);
    if (this.formEliminar.invalid) {
      this.formEliminar.markAllAsTouched();
      return;
    }

    const { id } = this.formEliminar.getRawValue();
    this.guardando.set(true);
    this.ninoService.delete(id!).pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: () => this.cambiarVista('listar'),
      error: (err) => this.error.set(this.mensajeDeError(err, 'Error al eliminar el registro'))
    });
  }

  private limpiarFormulario() {
    this.ninoSeleccionado.set(null);
    this.formActualizar.reset();
    this.formCrear.reset();
    this.formEliminar.reset();
  }

}