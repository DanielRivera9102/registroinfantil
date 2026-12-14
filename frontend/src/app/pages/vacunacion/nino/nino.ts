import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NinoModel, NinoCreate, esquema_al_dia, VacunaPendiente } from '../../../models/nino';
import { inject } from '@angular/core';
import { NinoService } from '../../../services/vacunacion/nino';
import { MadreModel } from '../../../models/madre';
import { MadreService } from '../../../services/vacunacion/madre';
import { Observable } from 'rxjs';
import { LocalidadService } from '../../../services/vacunacion/localidad';
import { LocalidadModel } from '../../../models/localidad';
import { computed } from '@angular/core';
import { Rol } from '../../../models/usuario';
import { AuthService } from '../../../services/accounts/auth';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatDivider } from '@angular/material/divider';

@Component({
  imports: [FormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule,
    MatCheckboxModule, MatCardModule, MatTableModule, MatDivider
  ],
  selector: 'app-nino',
  styleUrl: './nino.css',
  templateUrl: './nino.html',
})
export class NinoComponent {
  private ninoService = inject(NinoService)
  private madreService = inject(MadreService)
  private localidadService = inject(LocalidadService)
  private auth = inject(AuthService)
  ninos = signal<NinoModel[]> ([])
  madres = signal<MadreModel[]> ([])
  localidades = signal<LocalidadModel[]> ([])
  error = signal<string | null>(null);
  vista = signal<'listar' | 'crear' | 'actualizar' | 'eliminar'>('listar');
  idSeleccionado: number | null = null;
  nombre = "";
  apellido = "";
  cui = "";
  fecha_nacimiento = "";
  sexo = "";
  localidad = 0;
  madre = 0;
  esquema_completo = false
  displayedColumns: string[] = ['id','nombre','apellido','cui','sexo','fecha de nacimiento','localidad','madre',
  'esquema al dia', 'vacunas pendientes'];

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
      this.mostrarNinos();
    }
    if (nuevaVista === 'eliminar') {
      this.mostrarNinos();
    }
    if (nuevaVista === 'actualizar') {
      this.mostrarNinos();
    }
    if (nuevaVista === 'crear') {
      this.mostrarMadres()
      this.mostrarLocalidades()
    }
  }

  mostrarNinos (){
    this.ninoService.getAll().subscribe({
      next :(data) => {this.ninos.set(data)},
      error: (err) => {console.log('error'), err}
    })
  };

    mostrarMadres (){
    this.madreService.getAll().subscribe({
      next :(data) => {this.madres.set(data)},
      error: (err) => {console.log('error'), err}
    })
  };

    mostrarLocalidades() {
        this.localidadService.getAll().subscribe({
        next: (data) =>{ this.localidades.set(data)},
        error: (err) => {console.error('Error al cargar vacunas:', err)}
    });
  }

  crearNino (){
    const perfil = this.auth.perfil()
    if(!perfil) return
    let localidad: number;
    if (perfil.rol === Rol.SUPERVISOR) {
      localidad = this.localidad; 
    } else {
      if (!perfil.personal_localidad_id) return;
      localidad = perfil.personal_localidad_id;
    }
        const payload: NinoCreate = {
            nombre : this.nombre,
            apellido : this.apellido,
            cui : this.cui,
            fecha_nacimiento : this.fecha_nacimiento,
            sexo : this.sexo,
            localidad : localidad ,
            madre : this.madre
        };

    this.ninoService.create(payload).subscribe({     
      next: () => {this.limpiarFormulario();
      this.cambiarVista('listar'); 
      },
      error: () => {this.error.set('Error al crear al nino')
    }}
    )
  };

  actualizarNino(){
    if (!this.idSeleccionado) return;
    const payload: Partial<NinoCreate> = {};
      if (this.nombre?.trim()) {
        payload.nombre = this.nombre.trim()
      }
      if (this.cui?.trim()) {
        payload.cui = this.cui.trim();
      }
      if (this.fecha_nacimiento?.trim()) {
        payload.fecha_nacimiento = this.fecha_nacimiento.trim();
      }
      if (this.apellido?.trim()) {
        payload.apellido = this.apellido.trim();
      }
      if (this.sexo?.trim()) {
        payload.sexo = this.sexo.trim();
      }

    if (Object.keys(payload).length === 0) return;
    this.ninoService.update(this.idSeleccionado, payload).subscribe({     
      next: () => {this.limpiarFormulario();
      this.cambiarVista('listar'); 
      },
      error: () => {this.error.set('Error al actualizar al nino')
    }}
    )
  };

  eliminarNino() {
    if (!this.idSeleccionado) return;
    this.ninoService.delete(this.idSeleccionado).subscribe({
      next: () => {
        this.idSeleccionado = null;
        this.cambiarVista('listar');
      },
      error: () => this.error.set('Error al eliminar al nino')
    });
  }

  private limpiarFormulario() {
    this.idSeleccionado = null;
    this.nombre = '';
    this.cui = '';
    this.apellido = '';
    this.fecha_nacimiento = '';
    this.localidad = 0;
    this.sexo = '';
    this.madre = 0;
  }
}

