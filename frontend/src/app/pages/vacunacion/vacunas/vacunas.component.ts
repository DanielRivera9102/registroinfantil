import { Component } from '@angular/core';
import { inject } from '@angular/core';
import { VacunaModel, VacunaCreate } from '../../../models/vacuna';
import { VacunaService } from '../../../services/vacunacion/vacuna';
import { signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NinoService } from '../../../services/vacunacion/nino';
import { TipovacunaService } from '../../../services/vacunacion/tipovacuna';
import { NinoModel } from '../../../models/nino';
import { TipovacunaModel } from '../../../models/tipovacuna';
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
  imports : [FormsModule, MatInputModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatCheckboxModule,
    MatCardModule, MatTableModule, MatDivider
  ],
  selector: 'app-vacunas',
  styleUrl: './vacunas.component.css',
  templateUrl: './vacunas.component.html',
})
export class VacunasComponent {
  private vacunaService = inject(VacunaService);
  private NinoService = inject(NinoService);
  private TipoVacunaService = inject(TipovacunaService);
  private auth = inject(AuthService)
  vacunas = signal<VacunaModel[]>([]);
  tipovacunas = signal<TipovacunaModel[]>([]);
  ninos = signal<NinoModel[]>([]);
  error = signal<string | null>(null);
  vista = signal<'listar' | 'crear' | 'actualizar' | 'eliminar'>('listar');
  idSeleccionado: number | null = null;
  nino = 0;
  tipo_vacuna = 0;
  displayedColumns: string[] = ['id','nino_nombre','vacuna_nombre','fecha_aplicacion','personal_nombre'];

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
      this.mostrarVacunas()
    }
    if (nuevaVista === 'eliminar') {
      this.mostrarVacunas()
    }
    if (nuevaVista === 'crear') {
      this.mostrarNinos()
      this.mostrarTipoVacuna()
    }
    if(nuevaVista === 'actualizar'){
        this.mostrarVacunas()
        this.mostrarNinos()
        this.mostrarTipoVacuna()
    }
  }

  mostrarVacunas() {
    this.vacunaService.getAll().subscribe({
      next: (data) =>{ this.vacunas.set(data)},
      error: (err) => {console.error('Error al cargar vacunas:', err)
        this.error.set('Error al cargar vacunas')
      }
    });
  }  

  mostrarTipoVacuna() {
    this.TipoVacunaService.getAll().subscribe({
      next: (data) =>{ this.tipovacunas.set(data)},
      error: (err) => {console.error('Error al cargar vacunas:', err)
        this.error.set('Error al cargar vacunas')
      }
    });
  }  

  mostrarNinos() {
    this.NinoService.getAll().subscribe({
      next: (data) =>{ this.ninos.set(data)},
      error: (err) => {console.error('Error al cargar vacunas:', err)
        this.error.set('Error al cargar vacunas')
      }
    });

  }  
    crearVacuna() {
    const payload: VacunaCreate = {
      nino: this.nino,
      tipo_vacuna: this.tipo_vacuna,
    };
    this.vacunaService.create(payload).subscribe({
      next: () => {
        this.limpiarFormulario();
        this.cambiarVista('listar');
      },
      error: (err) => {
        console.error('Error al crear vacuna:', err);
        this.error.set('Error al crear vacuna');
      },
    });
  }

    actualizarVacuna(){
    if(!this.idSeleccionado)return;
    const payload: Partial<VacunaCreate> = { };
    
    if (this.tipo_vacuna > 0) {
      payload.tipo_vacuna = this.tipo_vacuna
    }

    if (Object.keys(payload).length === 0) return;
    this.vacunaService.update(this.idSeleccionado, payload).subscribe({
      next: () => {
        this.limpiarFormulario();
        this.cambiarVista('listar');
      },
      error: (err) => {
        console.error('Error al actualizar vacuna:', err);
        this.error.set('Error al actualizar vacuna');
      },
    });
  }

  eliminarVacuna() {
    if(!this.idSeleccionado) return;
    this.vacunaService.delete(this.idSeleccionado).subscribe({
      next: () =>{ this.limpiarFormulario();
        this.cambiarVista('listar');
      },
      error: (err) => {console.error('Error al eliminar vacunas:', err)
        this.error.set('Error al eliminar vacunas')
      }
    });
  }

  private limpiarFormulario() {
    this.idSeleccionado = null;
    this.tipo_vacuna = 0;
    this.nino = 0;
  }
}
