import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { inject, signal } from '@angular/core';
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

@Component({
  standalone : true,
  imports: [FormsModule, MatCheckboxModule, MatSelectModule, MatTableModule,
    MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule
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
  usuarios = signal<UsuarioModel[]>([]);
  madres = signal<MadreModel[]>([]);
  personales = signal<PersonalsaludModel[]>([]);
  error = signal<string | null>(null);
  vista = signal<'listar' | 'crear' | 'actualizar' | 'eliminar'>('listar');
  idSeleccionado: number | null = null;
  username = ''
  madre: number | null = null;
  personal:  number | null = null;
  is_active = true 
  rol : Rol = Rol.FAMILIAR
  password = ""
  usuarioSeleccionado = signal<UsuarioModel | null> (null);
  displayedColumns: string[] = ['id', 'usuario', 'rol', 'nombre del personal', 'nombre de la madre', 'usuario activo', 'fecha de creacion'];

  cambiarVista(nuevaVista: 'listar' | 'crear' | 'actualizar' | 'eliminar') {
    this.error.set(null); 
    this.vista.set(nuevaVista);
    if (nuevaVista === 'listar') {
      this.mostrarUsuario()
    }
    if (nuevaVista === 'eliminar') {
      this.mostrarUsuario()
    }
    if (nuevaVista === 'crear' ) {
      this.mostrarUsuario()
      this.mostrarPersonal()
      this.mostrarMadres()
    }
      if (nuevaVista === 'actualizar' ) {
      this.mostrarUsuario()
      this.mostrarPersonal()
      this.mostrarMadres()
    }
  }

  mostrarUsuario(){
    this.UsuarioService.getAll().subscribe({
      next:(data) =>{this.usuarios.set(data)},
      error: (err) => {this.error.set(JSON.stringify(err.error))}
    })
  }

  mostrarPersonal(){
    this.PersonalService.getAll().subscribe({
      next:(data) =>{this.personales.set(data)},
      error: (err) => {this.error.set(JSON.stringify(err.error))}
    })
  }

  mostrarMadres(){
    this.MadreService.getAll().subscribe({
      next:(data) =>{this.madres.set(data)},
      error: (err) => {this.error.set(JSON.stringify(err.error))}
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
        this.madre = user.madre;
        this.personal = user.personal;
        this.is_active = user.is_active;
      },
      error: (err) => {
        console.error(err);
        this.error.set(JSON.stringify(err.error));
      }
    });
  }

  crearUsuario(){
      const payload : UsuarioCreate = {
        username : this.username,
        password : this.password,
        is_active : true,
        rol : this.rol
      }
    if(this.madre && this.personal === null){
      payload.madre = this.madre
    } 
    if(this.personal && this.madre === null){
      payload.personal = this.personal
    } 
    this.UsuarioService.create(payload).subscribe({
      next:() =>{this.cambiarVista('listar')
        this.limpiarFormulario()
      },
      error: (err) => {this.error.set(JSON.stringify(err.error))}
    })
  }

  actualizarUsuario(){
    if(!this.idSeleccionado) return;
      const payload : Partial<UsuarioCreate> = {
      }
    this.cargarUsuario()
    if(!this.usuarioSeleccionado())return
    let user = this.usuarioSeleccionado()
    if(this.username?.trim() && this.username.trim() !== user?.username){
      payload.username = this.username.trim()
    } 
    if(this.password?.trim()){
      payload.password = this.password.trim()
    } 
    if(this.rol === Rol.FAMILIAR && this.madre !== user?.madre){
      payload.madre = this.madre
      payload.personal = null
    } 
    if((this.rol === Rol.PERSONAL_SALUD || this.rol === Rol.SUPERVISOR) && this.personal !== user?.personal){
      payload.personal = this.personal
      payload.madre = null
    } 
    if(this.is_active !== user?.is_active){
      payload.is_active = this.is_active
    }
    if(this.rol !== user?.rol){
      payload.rol = this.rol
    }

    this.UsuarioService.update(this.idSeleccionado, payload).subscribe({
      next:() =>{this.cambiarVista('listar')
        this.limpiarFormulario()
      },
      error: (err) => {    console.log(err);
    console.log(err.error);
    this.error.set(JSON.stringify(err.error))}
    })
  }

  eliminarUsuario(){
    if(!this.idSeleccionado) return
    this.UsuarioService.delete(this.idSeleccionado).subscribe({
      next:() =>{this.cambiarVista('listar')
        this.limpiarFormulario()
      },
      error: (err) => {this.error.set(JSON.stringify(err.error))}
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
