import { Injectable } from '@angular/core';
import { HttpClient, HttpBackend} from '@angular/common/http';
import { signal } from '@angular/core';
import { Observable, tap, throwError, shareReplay, finalize  } from 'rxjs';
import { Rol } from '../../models/usuario';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
    private httpRefresh: HttpClient;
    private renovacion: Observable<TokenPair> | null = null;
    perfil = signal<PerfilUsuario | null>(null);
    constructor(private http: HttpClient, backend : HttpBackend) {
            this.httpRefresh = new HttpClient(backend);
    }
    
    obtenerPerfil(): Observable<PerfilUsuario> {
        return this.http.get<PerfilUsuario>(
            'http://127.0.0.1:8000/api/me/'
        ).pipe(
            tap(data => this.perfil.set(data))
        );
    }

    login(username: string, password: string) {
    return this.http.post<TokenPair>(
        'http://127.0.0.1:8000/api/token/',
        {
            username,
            password
        }
    );
}
    guardarTokens(tokens: TokenPair) {
    sessionStorage.setItem('access', tokens.access);
    sessionStorage.setItem('refresh', tokens.refresh);
    }

    obtenerRefresh(): string | null {
        return sessionStorage.getItem('refresh');
    }

    obtenerAccess(): string | null {
    return sessionStorage.getItem('access');
    }

    logout() {
    sessionStorage.removeItem('access');
    sessionStorage.removeItem('refresh');
    this.perfil.set(null);
    }

    renovarTokens(): Observable<TokenPair> {

    if (this.renovacion) {
        return this.renovacion;
    }

    const refresh = this.obtenerRefresh();

    if (!refresh) {
        return throwError(() => new Error('No existe refresh token'));
    }

    this.renovacion = this.httpRefresh.post<TokenPair>(
        'http://127.0.0.1:8000/api/token/refresh/',
        { refresh }
    ).pipe(
        tap(tokens => this.guardarTokens(tokens)),
        finalize(() => this.renovacion = null),
        shareReplay(1)
    );

    return this.renovacion
}
}

export interface TokenPair {
  access: string;
  refresh: string;
}

export interface PerfilUsuario {
  id: number;
  username: string;
  rol: Rol
  personal_id: number | null;
  personal_localidad_id: number | null;
  madre_id: number | null;
}
