import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Servico, ReciboResponse, GerarReciboPayload } from '../models/servico.model';
import { ApiResponse } from '../models/api-response.model';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ServicoService {

  private apiUrl = `${environment.apiUrl}/servicos`;
  
  constructor(private http: HttpClient) {}

  // GET /servicos
  getServicos(): Observable<ApiResponse<Servico[]>> {
    return this.http.get<ApiResponse<Servico[]>>(this.apiUrl);
  }

  // GET /servicos/{id}
  getServicoById(id: number): Observable<Servico> {
    return this.http.get<Servico>(`${this.apiUrl}/${id}`);
  }

  // POST /servicos
  createServico(data: Partial<Servico>): Observable<Servico> {
    return this.http.post<Servico>(this.apiUrl, data);
  }

  // PUT /servicos/{id}
  updateServico(id: number, data: Partial<Servico>): Observable<Servico> {
    return this.http.put<Servico>(`${this.apiUrl}/${id}`, data);
  }

  // DELETE /servicos/{id}
  deleteServico(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  // POST /servicos/gerar-recibo
  gerarRecibo(
    payload: GerarReciboPayload
  ): Observable<ApiResponse<{ recibo: ReciboResponse }>> {

    return this.http.post<ApiResponse<{ recibo: ReciboResponse }>>(
      `${this.apiUrl}/gerar-recibo`,
      payload
    );
  }

  getConcluidos(): Observable<Servico[]> {
    return this.http.get<{ status: string; data: Servico[] }>(`${this.apiUrl}/status-concluidos`)
      .pipe(map(res => res.data));
  }

  // GET /servicos/recibos
  getRecibos(): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(
      `${this.apiUrl}/recibos`
    );
  }

  // GET /servicos/clientes/{clienteId}/recibos
  getRecibosPorCliente(clienteId: number): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(
      `${this.apiUrl}/clientes/${clienteId}/recibos`
    );
  }

  // PUT /recibos/{numero}/pagar
  pagarRecibo(numero: string): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(
      `${this.apiUrl}/recibos/${numero}/pagar`,
      {}
    );
  }

  // GET /recibos/{numero}/pdf
  visualizarReciboPdf(numero: string): void {
    const url = `${environment.apiUrl}/recibos/${numero}/pdf`;
    window.open(url, '_blank');
  }

cancelarRecibo(numero: string) {
  return this.http.delete(
    `${this.apiUrl}/recibos/${numero}`
  );
}

// PATCH /recibos/{servicoId}/remover-servico
removerServicoDoRecibo(servicoId: number): Observable<ApiResponse<any>> {
  return this.http.patch<ApiResponse<any>>(
    `${this.apiUrl}/recibos/${servicoId}/remover-servico`,
    {}
  );
}

// GET /recibos/{id}/servicos
getServicosDoRecibo(reciboId: number): Observable<Servico[]> {
  return this.http.get<ApiResponse<Servico[]>>(
    `${this.apiUrl}/recibos/${reciboId}/servicos`
  ).pipe(
    map(res => res.data)
  );
}


}
