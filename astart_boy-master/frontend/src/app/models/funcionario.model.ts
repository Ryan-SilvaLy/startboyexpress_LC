export interface Funcionario {
  id?: number;
  user_id?: number;
  nome_completo?: string;
  data_admissao?: string;
  data_desligamento?: string | null;
  cargo?: string;
  codigo_funcionario?: string;
  endereco_completo?: string;
  rg?: string;
  cpf?: string;
  data_nascimento?: string;
  estado_civil?: string;
  sexo?: string;
  nome_mae?: string;
  nome_pai?: string;
  tipo_carteira_motorista?: string;
}
