import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms'; 
import { AuthService } from '../../../services/accounts/auth';
import { Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';

@Component({
  imports: [FormsModule, MatFormFieldModule, MatButtonModule, MatCardModule, MatInputModule],
  selector: 'app-login',
  styleUrl: './login.component.css',
  templateUrl: './login.component.html',
})

export class LoginComponent {

  private Auth = inject(AuthService)
  private Router = inject(Router)
    username = '';
    password = '';
    mensajeError = signal<string | null > (null);

  iniciarSesion() {
  this.Auth.login(
    this.username,
    this.password
  ).subscribe({
    next: (tokens) => {
      this.Auth.guardarTokens(tokens)
      this.Auth.obtenerPerfil().subscribe({
          next: () => {
              this.Router.navigate(['/menu']);
          }
      });
    },
    error: (error) => {
      this.mensajeError.set('Credenciales incorrectas');
    }
  });
}
}
