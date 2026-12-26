import { Component, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { VacunaModel, VacunaCreate } from '../../../models/vacuna';
import { VacunaService } from '../../../services/vacunacion/vacuna';
import { NinoService } from '../../../services/vacunacion/nino';
import { TipovacunaService } from '../../../services/vacunacion/tipovacuna';
import { NinoModel } from '../../../models/nino';
import { TipovacunaModel } from '../../../models/tipovacuna';
import { Rol } from '../../../models/usuario';
import { AuthService } from '../../../services/accounts/auth';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatDivider } from '@angular/material/divider';
import { ListColumn, FuryListModule } from '../../../shared/fury/list';
import { FuryCardModule } from '../../../shared/fury/card';
import { mensajeError } from '../../../shared/errores/errorerhttp';
import { erroreshtml } from '../../../shared/errores/erroreshtml';

type Vista = 'listar' | 'crear' | 'actualizar' | 'eliminar';

@Component({
  imports: [
    ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatCardModule,
    MatTableModule, MatDivider, FuryCardModule, FuryListModule,],
  selector: 'app-vacunas',
  styleUrl: './vacunas.component.css',
  templateUrl: './vacunas.component.html',
})
export class VacunasComponent {
  private fb = inject(FormBuilder);
  private vacunaService = inject(VacunaService);
  private NinoService = inject(NinoService);
  private TipoVacunaService = inject(TipovacunaService);
  private auth = inject(AuthService);

  vacunas = signal<VacunaModel[]>([]);
  tipovacunas = signal<TipovacunaModel[]>([]);
  ninos = signal<NinoModel[]>([]);
  error = signal<string | null>(null);
  vista = signal<Vista>('listar');
  vacunaSeleccionada = signal<VacunaModel | null>(null);
  guardando = signal(false);
  filtro = signal('');

  formCrear = this.fb.nonNullable.group({
    nino: [null as number | null, Validators.required],
    tipo_vacuna: [null as number | null, Validators.required],
  });

  formActualizar = this.fb.nonNullable.group({
    id: [null as number | null, Validators.required],
    tipo_vacuna: [null as number | null, Validators.required],
  });

  formEliminar = this.fb.nonNullable.group({
    id: [null as number | null, Validators.required],
  });

  columns: ListColumn[] = [
    { name: 'ID', property: 'id', visible: true },
    { name: 'Nombre', property: 'nino_nombre', visible: true },
    { name: 'Vacuna', property: 'vacuna_nombre', visible: true },
    { name: 'Fecha de aplicacion', property: 'fecha_aplicacion', visible: true },
    { name: 'Personal', property: 'personal_nombre', visible: true },
  ];

  private mensajeDeError(err: HttpErrorResponse, porDefecto: string) {
    return mensajeError(err, porDefecto)
  }

  private controlError(error: string, formulario: FormGroup) {
    const control = formulario.get(error);
    return erroreshtml(control)
  }

  get visibleColumns(): string[] {
    return this.columns.filter((column) => column.visible).map((column) => column.property!);
  }

  vacunasFiltradas = computed(() => {
    const termino = this.filtro().trim().toLowerCase();
    const lista = this.vacunas();

    if (!termino) return lista;

    return lista.filter((vacuna) =>
      [vacuna.id, vacuna.vacuna_nombre, vacuna.nino_nombre, vacuna.personal_nombre, vacuna.tipo_vacuna]
        .join(' ')
        .toLowerCase()
        .includes(termino),
    );
  });

  onFilterChange(value: string): void {
    this.filtro.set(value);
  }

  esSupervisor = computed(() => this.auth.perfil()?.rol === Rol.SUPERVISOR);
  esPersonal = computed(() => this.auth.perfil()?.rol === Rol.PERSONAL_SALUD);
  esFamiliar = computed(() => this.auth.perfil()?.rol === Rol.FAMILIAR);

  cambiarVista(nuevaVista: Vista) {
    this.error.set(null);
    this.limpiarFormularios();
    this.vista.set(nuevaVista);

    if (nuevaVista === 'listar' || nuevaVista === 'eliminar') {
      this.mostrarVacunas();
    }
    if (nuevaVista === 'crear') {
      this.mostrarNinos();
      this.mostrarTipoVacuna();
    }
    if (nuevaVista === 'actualizar') {
      this.mostrarVacunas();
      this.mostrarNinos();
      this.mostrarTipoVacuna();
    }
  }

  cargarVacuna() {
    const id = this.formActualizar.controls.id.value;
    if (!id) return;

    this.vacunaSeleccionada.set(null);
    this.vacunaService.get(id).subscribe({
      next: (v) => {
        if (this.formActualizar.controls.id.value !== id) return;
        this.vacunaSeleccionada.set(v);
        this.formActualizar.controls.tipo_vacuna.setValue(v.tipo_vacuna);
      },
      error: (err: HttpErrorResponse) => {
        console.error(err);
        this.error.set(this.mensajeDeError(err, 'Error al cargar la vacuna'));
      },
    });
  }

  mostrarVacunas() {
    this.vacunaService.getAll().subscribe({
      next: (data) => this.vacunas.set(data),
      error: (err: HttpErrorResponse) => {
        console.error('Error al cargar vacunas:', err);
        this.error.set(this.mensajeDeError(err, 'Error al cargar vacunas'));
      },
    });
  }

  mostrarTipoVacuna() {
    this.TipoVacunaService.getAll().subscribe({
      next: (data) => this.tipovacunas.set(data),
      error: (err: HttpErrorResponse) => {
        console.error('Error al cargar tipos de vacuna:', err);
        this.error.set(this.mensajeDeError(err, 'Error al cargar los tipos de vacuna'));
      },
    });
  }

  mostrarNinos() {
    this.NinoService.getAll().subscribe({
      next: (data) => this.ninos.set(data),
      error: (err: HttpErrorResponse) => {
        console.error('Error al cargar niños:', err);
        this.error.set(this.mensajeDeError(err, 'Error al cargar los niños'));
      },
    });
  }

  crearVacuna() {
    if (this.formCrear.invalid) {
      this.formCrear.markAllAsTouched();
      return;
    }

    const { nino, tipo_vacuna } = this.formCrear.getRawValue();
    const payload: VacunaCreate = { nino: nino!, tipo_vacuna: tipo_vacuna! };

    this.guardando.set(true);
    this.vacunaService.create(payload).pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: () => this.cambiarVista('listar'),
      error: (err: HttpErrorResponse) => {
        console.error('Error al crear vacuna:', err);
        this.error.set(this.mensajeDeError(err, 'Error al crear vacuna'));
      },
    });
  }

  actualizarVacuna() {
    if (this.formActualizar.invalid) {
      this.formActualizar.markAllAsTouched();
      return;
    }

    const { id, tipo_vacuna } = this.formActualizar.getRawValue();
    const original = this.vacunaSeleccionada();

    if (!original || original.id !== id) {
      this.error.set('Espere a que se cargue la vacuna seleccionada');
      return;
    }
    if (tipo_vacuna === original.tipo_vacuna) {
      this.error.set('No hay cambios para actualizar');
      return;
    }

    const payload: Partial<VacunaCreate> = { tipo_vacuna: tipo_vacuna! };

    this.error.set(null);
    this.guardando.set(true);
    this.vacunaService
      .update(id!, payload)
      .pipe(finalize(() => this.guardando.set(false)))
      .subscribe({
        next: () => this.cambiarVista('listar'),
        error: (err: HttpErrorResponse) => {
          console.error('Error al actualizar vacuna:', err);
          this.error.set(this.mensajeDeError(err, 'Error al actualizar vacuna'));
        },
      });
  }

  eliminarVacuna() {
    if (this.formEliminar.invalid) {
      this.formEliminar.markAllAsTouched();
      return;
    }

    const { id } = this.formEliminar.getRawValue();

    this.guardando.set(true);
    this.vacunaService
      .delete(id!)
      .pipe(finalize(() => this.guardando.set(false)))
      .subscribe({
        next: () => this.cambiarVista('listar'),
        error: (err: HttpErrorResponse) => {
          console.error('Error al eliminar vacuna:', err);
          this.error.set(this.mensajeDeError(err, 'Error al eliminar vacuna'));
        },
      });
  }

  private limpiarFormularios() {
    this.formCrear.reset();
    this.formActualizar.reset();
    this.formEliminar.reset();
    this.vacunaSeleccionada.set(null);
  }

}