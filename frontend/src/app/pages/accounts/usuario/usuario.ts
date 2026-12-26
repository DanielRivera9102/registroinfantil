import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule, Validators } from '@angular/forms';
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

@Component({
  standalone: true,
  imports: [FormsModule, MatCheckboxModule, MatSelectModule, MatTableModule, MatDivider,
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

  idSeleccionado: number | null = null;
  username = ''
  madre: number | null = null;
  personal: number | null = null;
  is_active = true
  password = ""

  filtro = signal('');
  columns: ListColumn[] = [
    { name: 'ID', property: 'id', visible: true },
    { name: 'Usuario', property: 'usuario', visible: true },
    { name: 'Rol', property: 'rol', visible: true },
    { name: 'Personal', property: 'nombre del personal', visible: true },
    { name: 'Madre', property: 'nombre de la madre', visible: true },
    { name: 'Activo', property: 'usuario activo', visible: true },
    { name: 'Fecha de creación', property: 'fecha de creacion', visible: true }];

  formCrer = this.fb.nonNullable.group({
    nombre: [null as string | null, [Validators.required, Validators.maxLength(70), Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ]{1,70}$/)]],
    contrasena: [null as string | null, [Validators.required, Validators.maxLength(50), Validators.minLength(4),
    Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ]{1,70}$/)]],
    personal: [null as number | null, []],
    madre: [null as number | null, []],
    rol: [null as Rol | null, [Validators.required, Validators.maxLength(30),]]
  })

  formActualizar = this.fb.nonNullable.group({
    id: [null as number | null, [Validators.required]],
    nombre: [null as string | null, [Validators.maxLength(70), Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ]{1,70}$/)]],
    contrasena: [null as string | null, [Validators.maxLength(50), Validators.minLength(4), Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ]{1,70}$/)]],
    rol: [null as Rol | null, [Validators.maxLength(30),]],
    activo: [null as boolean | null, []]
  })

  get visibleColumns(): string[] {
    return this.columns
      .filter(column => column.visible)
      .map(column => column.property!);
  }

  cambiarVista(nuevaVista: 'listar' | 'crear' | 'actualizar' | 'eliminar') {
    this.error.set(null);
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
      error: (err) => { this.error.set(JSON.stringify(err.error)) }
    })
  }

  mostrarPersonal() {
    this.PersonalService.getAll().subscribe({
      next: (data) => { this.personales.set(data) },
      error: (err) => { this.error.set(JSON.stringify(err.error)) }
    })
  }

  mostrarMadres() {
    this.MadreService.getAll().subscribe({
      next: (data) => { this.madres.set(data) },
      error: (err) => { this.error.set(JSON.stringify(err.error)) }
    })
  }

  cargarUsuario() {
    if (!this.idSeleccionado) return;

    this.UsuarioService.get(this.idSeleccionado).subscribe({
      next: (user) => {
        this.usuarioSeleccionado.set(user);

        this.username = user.username;
        this.password = '';
        this.rol = user.rol;
        this.madre = user.madre ?? null;
        this.personal = user.personal ?? null;
        this.is_active = user.is_active;
      },
      error: (err) => {
        console.error(err);
        this.error.set(JSON.stringify(err.error));
      }
    });
  }

  crearUsuario() {
    const payload: UsuarioCreate = {
      username: this.username,
      password: this.password,
      is_active: true,
      rol: this.rol
    }
    if (this.madre && this.personal === null) {
      payload.madre = this.madre
    }
    if (this.personal && this.madre === null) {
      payload.personal = this.personal
    }
    this.UsuarioService.create(payload).subscribe({
      next: () => {
        this.cambiarVista('listar')
        this.limpiarFormulario()
      },
      error: (err) => { this.error.set(JSON.stringify(err.error)) }
    })
  }

  actualizarUsuario() {
    const user = this.usuarioSeleccionado();
    if (!this.idSeleccionado || !user) return;
    const payload: Partial<UsuarioCreate> = {
    }

    if (this.username?.trim() && this.username.trim() !== user?.username) {
      payload.username = this.username.trim()
    }
    if (this.password) {
      payload.password = this.password
    }
    if (this.rol === Rol.FAMILIAR && this.madre !== user?.madre) {
      payload.madre = this.madre
      payload.personal = null
    }
    if ((this.rol === Rol.PERSONAL_SALUD || this.rol === Rol.SUPERVISOR) && this.personal !== user?.personal) {
      payload.personal = this.personal
      payload.madre = null
    }
    if (this.is_active !== user?.is_active) {
      payload.is_active = this.is_active
    }
    if (this.rol !== user?.rol) {
      payload.rol = this.rol
    }
    if (Object.keys(payload).length === 0) {
      this.cambiarVista('listar');
      return;
    }

    this.UsuarioService.update(this.idSeleccionado, payload).subscribe({
      next: () => {
        this.cambiarVista('listar')
        this.limpiarFormulario()
      },
      error: (err) => {
        console.log(err);
        console.log(err.error);
        this.error.set(JSON.stringify(err.error))
      }
    })
  }

  eliminarUsuario() {
    if (!this.idSeleccionado) return
    this.UsuarioService.delete(this.idSeleccionado).subscribe({
      next: () => {
        this.cambiarVista('listar')
        this.limpiarFormulario()
      },
      error: (err) => { this.error.set(JSON.stringify(err.error)) }
    })
  }

  private limpiarFormulario() {
    this.idSeleccionado = null;
    this.username = '';
    this.password = '';
    this.is_active = true;
    this.madre = null;
    this.personal = null
    this.rol = Rol.FAMILIAR
  }
}
