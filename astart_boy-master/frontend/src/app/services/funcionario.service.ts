import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Funcionario } from '../models/funcionario.model';
import { environment } from '../../environments/environment';


@Injectable({
  providedIn: 'root'
})
export class FuncionarioService {

  private apiUrl = `${environment.apiUrl}/funcionarios`;

  constructor(private http: HttpClient) {}

  // GET /funcionarios
  getFuncionarios(): Observable<Funcionario[]> {
    return this.http.get<Funcionario[]>(this.apiUrl);
  }

  // GET /funcionarios/{id}
  getFuncionarioById(id: number): Observable<Funcionario> {
    return this.http.get<Funcionario>(`${this.apiUrl}/${id}`);
  }

  // POST /funcionarios
  createFuncionario(data: Partial<Funcionario>): Observable<Funcionario> {
    return this.http.post<Funcionario>(this.apiUrl, data);
  }

  // PUT /funcionarios/{id}
  updateFuncionario(id: number, data: Partial<Funcionario>): Observable<Funcionario> {
    return this.http.put<Funcionario>(`${this.apiUrl}/${id}`, data);
  }

  // DELETE /funcionarios/{id}
  deleteFuncionario(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

}
