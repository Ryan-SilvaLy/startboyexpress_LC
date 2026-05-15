export interface Cliente {
  id: number;
  nome_cliente: string;

  endereco: string;
  bairro: string | null;  
  estado: string;
  cidade: string;
  cep: string;
  inscricao_estadual: string | null;

  cnpj: string | null;
  cpf: string | null;
  email: string;
  telefone_principal: string;
  observacoes: string | null;

  created_at: string;
  updated_at: string;
}
