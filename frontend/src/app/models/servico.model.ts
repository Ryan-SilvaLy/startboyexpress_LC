import { Cliente } from './cliente.model';
import { Funcionario } from './funcionario.model';
import { Rota } from './rota.model';
import { DadosBancarios } from './dados-bancarios.model';

export type ServicoStatus = 'pendente' | 'concluido' | 'cancelado';
export type PagamentoStatus = 'pendente' | 'recibo_gerado' | 'pago';


export interface Servico {
  id?: number;

  rota_id: number;
  cliente_id: number;
  funcionario_id: number;

  solicitante_nome: string;
  observacao?: string | null;

  status?: ServicoStatus;

  // ===== CAMPOS DE RECIBO / PAGAMENTO =====
  numero_recibo?: string | null;
  data_recibo?: string | null;
  a_pagar?: PagamentoStatus | null;

  data_pagamento?: string | null;
  descontos?: number | null;
  outras_despesas?: number | null;

  created_at?: string;
  updated_at?: string;

  // Relacionamentos
  rota?: Rota;
  cliente?: Cliente;
  funcionario?: Funcionario;
}


export interface ReciboResponse {
  numero: string;
  data: string;
  servicos: number[];
}

export interface GerarReciboPayload {
  servicos: number[];
  dados_bancarios_id: number; 
  data_pagamento: string | null;
  descontos: number;
  outras_despesas: number;
}


export interface ClienteRecibo {
  id: number;
  nome: string;
}

export interface Recibo {
  numero_recibo: string;
  data_recibo: string;
  status: string;
  cliente: ClienteRecibo;
  dados_bancarios?: DadosBancarios;
  total: number;
  servicos: any[];
}
