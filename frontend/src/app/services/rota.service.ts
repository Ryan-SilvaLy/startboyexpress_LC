import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { Rota } from '../models/rota.model';
import { environment } from '../../environments/environment';


interface ApiResponse<T> {
  status: string;
  message: string;
  data: T;
}

@Injectable({
  providedIn: 'root'
})
export class RotaService {

  private apiUrl = `${environment.apiUrl}/rotas`;

  // ===================== REFRESH GLOBAL =====================
  private refreshSource = new Subject<void>();
  refresh$ = this.refreshSource.asObservable();

  constructor(private http: HttpClient) {}

  // ===================== DISPARAR REFRESH =====================
  dispararRefresh() {
    this.refreshSource.next();
  }

  // ===================== CRUD =====================

  // Criar rota
  createRota(data: Partial<Rota>): Observable<ApiResponse<Rota>> {
    return this.http.post<ApiResponse<Rota>>(this.apiUrl, data);
  }

  // GET /rotas
  getRotas(): Observable<ApiResponse<Rota[]>> {
    return this.http.get<ApiResponse<Rota[]>>(this.apiUrl);
  }

  // GET /rotas/{id}
  getRotaById(id: number): Observable<ApiResponse<Rota>> {
    return this.http.get<ApiResponse<Rota>>(`${this.apiUrl}/${id}`);
  }

  // PUT /rotas/{id}
  updateRota(id: number, data: Partial<Rota>): Observable<ApiResponse<Rota>> {
    return this.http.put<ApiResponse<Rota>>(`${this.apiUrl}/${id}`, data);
  }

  // DELETE /rotas/{id}
  deleteRota(id: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.apiUrl}/${id}`);
  }
}
