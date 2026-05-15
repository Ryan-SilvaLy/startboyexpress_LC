export interface DadosBancarios {
  id?: number;
  user_id: number;
  nome_conta: string;
  pix?: string | null;
  agencia?: string | null;
  conta_corrente?: string | null;
  correntista: string;
  created_at?: string;
  updated_at?: string;
}
