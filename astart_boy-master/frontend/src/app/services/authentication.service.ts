import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { AuthResponse } from '../models/auth-response.model';
import { User } from '../models/user.model';
import { environment } from '../../environments/environment';


@Injectable({
  providedIn: 'root'
})
export class AuthenticationService {


  constructor(private http: HttpClient) {

  }

  private apiUrl = `${environment.apiUrl}`;


  // Faz login e retorna o token + usuário
  login(username: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, { username, password });
  }

  // Logout: remove token local e opcionalmente chama /logout no backend
  logout(): Observable<any> {
    const token = this.getToken();
    if (!token) return of(null);

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.post(`${this.apiUrl}/logout`, {}, { headers });
  }


  // Retorna os dados do usuário logado via /me
  getMe(): Observable<User> {
    const token = this.getToken();
    if (!token) return throwError(() => new Error('Sem token'));

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.get<User>(`${this.apiUrl}/me`, { headers });
  }

  // Salva token no localStorage
  saveToken(token: string) {
    localStorage.setItem('auth_token', token);
  }

  // Pega token do localStorage
  getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  // Remove token do localStorage
  clearToken() {
    localStorage.removeItem('auth_token');
  }

  // Checa se o usuário está logado
  isLoggedIn(): boolean {
    return !!this.getToken();
  }

}
