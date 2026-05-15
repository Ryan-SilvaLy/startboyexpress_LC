import { Cliente } from './cliente.model';
import { Servico } from './servico.model';


export interface Rota {
  id?: number;

  cliente_id: number | null; // pode ser null se não tiver cliente vinculado

  endereco_inicio: string;
  endereco_fim: string;
  tipo_entrega: string;
  valor: number;
  observacao?: string | null;

  data_rota: string;
  created_at?: string;
  updated_at?: string;

  // Relacionamentos
  cliente?: Cliente;
  servicos?: Servico[];
}
