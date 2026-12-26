import { Component, inject, signal, computed } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TipovacunaService } from '../../../services/vacunacion/tipovacuna';
import { TipovacunaCreate, TipovacunaModel } from '../../../models/tipovacuna';
import { Rol } from '../../../models/usuario';
import { AuthService } from '../../../services/accounts/auth';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatDividerModule } from '@angular/material/divider';
import { FuryCardModule } from '../../../shared/fury/card';
import { FuryListModule, ListColumn } from '../../../shared/fury/list';
import { ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { mensajeError } from '../../../shared/errores/errorerhttp';
import { erroreshtml } from '../../../shared/errores/erroreshtml';

@Component({
  imports: [ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule,
    FuryCardModule, FuryListModule, MatTableModule, MatDividerModule],
  selector: 'app-tipovacuna',
  styleUrl: './tipovacuna.css',
  templateUrl: './tipovacuna.html',
})
export class TipovacunaComponent {
  private tipovacunaservice = inject(TipovacunaService)
  private auth = inject(AuthService)
  private fb = inject(FormBuilder)

  tipovacunas = signal<TipovacunaModel[]>([]);
  error = signal<string | null>(null);
  vista = signal<'listar' | 'crear' | 'actualizar' | 'eliminar'>('listar');
  tpSeleccionada = signal<TipovacunaModel | null>(null);
  guardando = signal(false)

  filtro = signal('');
  columns: ListColumn[] = [
    { name: 'ID', property: 'id', visible: true },
    { name: 'Nombre', property: 'nombre', visible: true },
    { name: 'Edad recomendada en meses', property: 'edad_recomendada_meses', visible: true }];

  formCrear = this.fb.nonNullable.group({
    nombre: ['' as string, [Validators.required, Validators.maxLength(50), Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]{1,50}$/)]],
    edad_recomendada_meses: [null as number | null, [Validators.required, Validators.min(0), Validators.pattern(/^\d{1,3}$/)]],
  });

  formActualizar = this.fb.nonNullable.group({
    id: [null as number | null, Validators.required],
    nombre: ['' as string, [Validators.required, Validators.maxLength(50), Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]{1,50}$/)]],
    edad_recomendada_meses: [null as number | null, [Validators.min(0)], Validators.pattern(/^\d{1,3}$/)],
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

  esSupervisor = computed(() => this.auth.perfil()?.rol === Rol.SUPERVISOR);
  esPersonal = computed(() => this.auth.perfil()?.rol === Rol.PERSONAL_SALUD);
  esFamiliar = computed(() => this.auth.perfil()?.rol === Rol.FAMILIAR);

  cambiarVista(nuevaVista: 'listar' | 'crear' | 'actualizar' | 'eliminar') {
    this.error.set(null);
    this.limpiarFormulario()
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

  cargarTipoVacuna() {
    const id = this.formActualizar.controls.id.value;
    if (!id) return;

    this.tipovacunaservice.get(id).subscribe({
      next: (tp) => {
        this.tpSeleccionada.set(tp);
        this.formActualizar.patchValue({
          id: tp.id,
          nombre: tp.nombre,
          edad_recomendada_meses: tp.edad_recomendada_meses,
        });
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(this.mensajeDeError(err, 'Error al cargar'));
      }
    });
  }

  mostraTipoVacuna() {
    this.tipovacunaservice.getAll().subscribe({
      next: (data) => { this.tipovacunas.set(data) },
      error: (err) => {
        console.error('Error al cargar vacunas:', err)
        this.error.set(this.mensajeDeError(err, 'Error al cargar'))
      }
    });
  }

  crearTipoVacuna() {
    if (this.formCrear.invalid) {
      this.formCrear.markAllAsTouched();
      return;
    }

    const { nombre, edad_recomendada_meses } = this.formCrear.getRawValue()
    const payload: TipovacunaCreate = {
      nombre: nombre,
      edad_recomendada_meses: edad_recomendada_meses!,
    }
    this.guardando.set(true)
    this.tipovacunaservice.create(payload).pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: () => {
        this.cambiarVista('listar');
      },
      error: (err: HttpErrorResponse) => this.error.set(this.mensajeDeError(err, 'Error al cargar'))
    });
  }

  actualizarTipoVacuna() {
    if (this.formActualizar.invalid) {
      this.formActualizar.markAllAsTouched();
      return;
    }

    const { id, nombre, edad_recomendada_meses } = this.formActualizar.getRawValue()
    const original = this.tpSeleccionada()

    if (!original || original.id !== id) {
      this.error.set('Espere a que se cargue la vacuna seleccionada');
      return;
    }
    if (id === original.id && nombre === original.nombre && edad_recomendada_meses === original.edad_recomendada_meses) {
      this.error.set('No hay cambios para actualizar');
      return;
    }

    const payload: Partial<TipovacunaCreate> = { nombre: nombre, edad_recomendada_meses: edad_recomendada_meses! };

    if (Object.keys(payload).length === 0) return;
    this.guardando.set(true)
    this.tipovacunaservice.update(id!, payload).pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: () => {
        this.cambiarVista('listar');
      },
      error: (err: HttpErrorResponse) => this.error.set(this.mensajeDeError(err, 'Error al cargar'))
    });
  }

  eliminarTipoVacuna() {
    if (this.formEliminar.invalid) {
      this.formEliminar.markAllAsTouched();
      return;
    }
    const { id } = this.formEliminar.getRawValue()
    this.guardando.set(true)

    this.tipovacunaservice.delete(id!).pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: () => {
        this.cambiarVista('listar');
      },
      error: (err) => this.error.set(this.mensajeDeError(err, 'Error al cargar'))
    });
  }

  private limpiarFormulario() {
    this.formActualizar.reset()
    this.formCrear.reset()
    this.formEliminar.reset()
    this.tpSeleccionada.set(null)
  }


}
