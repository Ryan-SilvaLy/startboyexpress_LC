import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { DadosBancarios } from '../models/dados-bancarios.model';
import { environment } from '../../environments/environment';


@Injectable({
  providedIn: 'root'
})
export class DadosBancariosService {

  private apiUrl = `${environment.apiUrl}/dados-bancarios`;

  constructor(private http: HttpClient) {}

  // GET /dados-bancarios
  getDados(): Observable<DadosBancarios[]> {
    return this.http.get<DadosBancarios[]>(this.apiUrl);
  }

  // GET /dados-bancarios/{id}
  getDadoById(id: number): Observable<DadosBancarios> {
    return this.http.get<DadosBancarios>(`${this.apiUrl}/${id}`);
  }

  // POST /dados-bancarios
  createDado(data: Partial<DadosBancarios>): Observable<DadosBancarios> {
    return this.http.post<DadosBancarios>(this.apiUrl, data);
  }

  // PUT /dados-bancarios/{id}
  updateDado(id: number, data: Partial<DadosBancarios>): Observable<DadosBancarios> {
    return this.http.put<DadosBancarios>(`${this.apiUrl}/${id}`, data);
  }

  // DELETE /dados-bancarios/{id}
  deleteDado(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  // PATCH /dados-bancarios/{id}/definir-principal
  definirPrincipal(id: number): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${id}/definir-principal`, {});
  }

}
