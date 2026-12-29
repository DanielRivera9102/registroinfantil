import { Component, inject, signal, computed } from '@angular/core';
import { AbstractControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { UsuarioService } from '../../../services/accounts/usuario';
import { UsuarioCreate, UsuarioModel } from '../../../models/usuario';
import { PersonalsaludService } from '../../../services/vacunacion/personalsalud';
import { MadreService } from '../../../services/vacunacion/madre';
import { Rol } from '../../../models/usuario';
import { MadreModel } from '../../../models/madre';
import { PersonalsaludModel } from '../../../models/personalsalud';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { FuryCardModule } from '../../../shared/fury/card';
import { MatDivider } from '@angular/material/divider';
import { FuryListModule } from '../../../shared/fury/list';
import { ListColumn } from '../../../shared/fury/list';
import { erroreshtml } from '../../../shared/errores/erroreshtml';
import { mensajeError } from '../../../shared/errores/errorerhttp';
import { FormBuilder } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, MatCheckboxModule, MatSelectModule, MatTableModule, MatDivider,
    MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule, FormsModule, FuryCardModule, FuryListModule
  ],
  selector: 'app-usuario',
  styleUrl: './usuario.css',
  templateUrl: './usuario.html',
})
export class UsuarioComponent {
  Rol = Rol
  private UsuarioService = inject(UsuarioService)
  private PersonalService = inject(PersonalsaludService)
  private MadreService = inject(MadreService)
  private fb = inject(FormBuilder)

  usuarios = signal<UsuarioModel[]>([]);
  madres = signal<MadreModel[]>([]);
  personales = signal<PersonalsaludModel[]>([]);
  error = signal<string | null>(null);
  vista = signal<'listar' | 'crear' | 'actualizar' | 'eliminar'>('listar');
  guardando = signal(false)
  usuarioSeleccionado = signal<UsuarioModel | null>(null);
  rol: Rol = Rol.FAMILIAR

  filtro = signal('');
  columns: ListColumn[] = [
    { name: 'ID', property: 'id', visible: true },
    { name: 'Usuario', property: 'usuario', visible: true },
    { name: 'Rol', property: 'rol', visible: true },
    { name: 'Personal', property: 'nombre del personal', visible: true },
    { name: 'Madre', property: 'nombre de la madre', visible: true },
    { name: 'Activo', property: 'usuario activo', visible: true },
    { name: 'Fecha de creación', property: 'fecha de creacion', visible: true }];

  formCrear = this.fb.nonNullable.group({
    username: [null as string | null, [Validators.required, Validators.maxLength(70), Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ0-9]{1,70}$/)]],
    contrasena: [null as string | null, [Validators.required, Validators.maxLength(50), Validators.minLength(4)]],
    personal: [null as number | null, []],
    madre: [null as number | null, []],
    rol: [Rol.FAMILIAR as Rol | null, [Validators.required, Validators.maxLength(30),]]
  })

  formActualizar = this.fb.nonNullable.group({
    id: [null as number | null, [Validators.required]],
    username: [null as string | null, [Validators.maxLength(70), Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ0-9]{1,70}$/)]],
    contrasena: [null as string | null, [Validators.maxLength(50), Validators.minLength(4)]],
    rol: [null as Rol | null, [Validators.maxLength(30),]],
    personal: [null as number | null, []],
    madre: [null as number | null, []],
    activo: [null as boolean | null, []]
  })

  formEliminar = this.fb.group({
    id: [null as number | null, [Validators.required]]
  })

  protected mensajeHttp(error: HttpErrorResponse, porDefecto: string) {
    return mensajeError(error, porDefecto)
  }

  protected controlError(err: string, form: FormGroup) {
    const error = form.get(err)
    return erroreshtml(error)
  }

  get visibleColumns(): string[] {
    return this.columns
      .filter(column => column.visible)
      .map(column => column.property!);
  }

  cambiarVista(nuevaVista: 'listar' | 'crear' | 'actualizar' | 'eliminar') {
    this.error.set(null);
    this.limpiarFormulario()
    this.vista.set(nuevaVista);
    if (nuevaVista === 'listar') {
      this.mostrarUsuario()
    }
    if (nuevaVista === 'eliminar') {
      this.mostrarUsuario()
    }
    if (nuevaVista === 'crear') {
      this.mostrarUsuario()
      this.mostrarPersonal()
      this.mostrarMadres()
    }
    if (nuevaVista === 'actualizar') {
      this.mostrarUsuario()
      this.mostrarPersonal()
      this.mostrarMadres()
    }
  }

  usuariosFiltrados = computed(() => {
    const termino = this.filtro().trim().toLowerCase();
    const lista = this.usuarios();

    if (!termino) return lista;

    return lista.filter(usuario => [
      usuario.id,
      usuario.username,
      usuario.rol,
      usuario.personal_nombre ?? '',
      usuario.madre_nombre ?? '',
      usuario.is_active ? 'Si' : 'No',
      usuario.date_joined
    ].join(' ').toLowerCase().includes(termino));
  });

  onFilterChange(value: string): void {
    this.filtro.set(value);
  }

  mostrarUsuario() {
    this.UsuarioService.getAll().subscribe({
      next: (data) => { this.usuarios.set(data) },
      error: (err) => { this.error.set(this.mensajeHttp(err, "error al cargar")) }
    })
  }

  mostrarPersonal() {
    this.PersonalService.getAll().subscribe({
      next: (data) => { this.personales.set(data) },
      error: (err) => { this.error.set(this.mensajeHttp(err, "error al cargar")) }
    })
  }

  mostrarMadres() {
    this.MadreService.getAll().subscribe({
      next: (data) => { this.madres.set(data) },
      error: (err) => { this.error.set(this.mensajeHttp(err, "error al cargar")) }
    })
  }

  cargarUsuario() {
    const id = this.formActualizar.controls.id.value
    if (!id) return

    this.UsuarioService.get(id).subscribe({
      next: (user) => {
        if (this.formActualizar.controls.id.value !== user.id) {
          return;
        }
        this.usuarioSeleccionado.set(user);
        this.formActualizar.patchValue({
          id: user.id,
          username: user.username,
          rol: user.rol,
          activo: user.is_active,
          personal: user.personal ?? null,
          madre: user.madre ?? null
        })
      },
      error: (err) => {
        this.error.set(this.mensajeHttp(err, "error al cargar"))
      }
    });
  }

  crearUsuario() {
    if (this.formCrear.invalid) {
      this.formCrear.markAllAsTouched();
      return;
    }
    const { username, contrasena, rol, personal, madre } = this.formCrear.getRawValue()

    const payload: UsuarioCreate = {
      username: username!,
      password: contrasena!,
      is_active: true,
      rol: rol!,
      personal: personal,
      madre: madre
    }

    if (payload.rol === Rol.FAMILIAR) {
      payload.personal = null
    }

    if (payload.rol === Rol.PERSONAL_SALUD || payload.rol === Rol.SUPERVISOR) {
      payload.madre = null
    }
    this.guardando.set(true)
    this.UsuarioService.create(payload).pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: () => {
        this.cambiarVista('listar')
      },
      error: (err) => { this.error.set(this.mensajeHttp(err, "error al crear")) }
    })
  }

  actualizarUsuario() {
    if (this.formActualizar.invalid) {
      this.formActualizar.markAllAsTouched();
      return;
    }
    const { id, contrasena, username, rol, personal, madre, activo } = this.formActualizar.getRawValue()
    const original = this.usuarioSeleccionado();
    const personalFinal = (rol === Rol.PERSONAL_SALUD || rol === Rol.SUPERVISOR) ? personal : null;
    const madreFinal = (rol === Rol.FAMILIAR) ? madre : null;

    if (!original || original.id !== id) {
      this.error.set('Espere a que se cargue el usuario seleccionada');
      return;
    }

    if ((rol === Rol.FAMILIAR && !madreFinal) || ((rol === Rol.PERSONAL_SALUD || rol === Rol.SUPERVISOR) && !personalFinal)) {
      this.error.set('Debe seleccionar el dueño del usuario correspondiente al rol');
      return;
    }

    if (username === original.username && madreFinal === (original.madre ?? null) && personalFinal === (original.personal ?? null) &&
      activo === original.is_active && rol === original.rol && !contrasena) {
      this.error.set('No hay cambios para actualizar');
      return;
    }
    const payload: Partial<UsuarioCreate> = {
      username: username!, personal: personalFinal ?? null, madre:madreFinal ?? null,
      is_active: activo!, rol: rol!
    }

    if (contrasena) {
      payload.password = contrasena;
    }

    if (Object.keys(payload).length === 0) {
      this.cambiarVista('listar');
      return;
    }
    this.guardando.set(true)
    this.UsuarioService.update(id, payload).pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: () => {
        this.limpiarFormulario()
      },
      error: (err) => {
        this.error.set(this.mensajeHttp(err, "error al actualizar"))
      }
    })
  }

  eliminarUsuario() {
    if (this.formEliminar.invalid) {
      this.formEliminar.markAllAsTouched();
      return;
    }
    const { id } = this.formEliminar.value
    if (!id) return
    this.guardando.set(true)
    this.UsuarioService.delete(id).pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: () => {
        this.limpiarFormulario()
      },
      error: (err) => { this.error.set(this.mensajeHttp(err, "Error al eliminar")) }
    })
  }

  private limpiarFormulario() {
    this.usuarioSeleccionado.set(null)
    this.formCrear.reset()
    this.error.set(null)
    this.formActualizar.reset()
    this.formEliminar.reset()
    this.rol = Rol.FAMILIAR
  }
}
