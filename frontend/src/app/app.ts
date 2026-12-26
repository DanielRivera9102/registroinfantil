import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './services/accounts/auth';
import { inject } from '@angular/core';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('frontend');
  private auth = inject(AuthService)
    ngOnInit() {

    if (this.auth.obtenerAccess()) {

      this.auth.obtenerPerfil().subscribe({
        error: err => console.error('Error al recuperar perfil', err)
      });

    }

  }
}
