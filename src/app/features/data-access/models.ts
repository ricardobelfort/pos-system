// Enums
export type MetodoPagamento = 'pix' | 'dinheiro' | 'cartao' | 'outro';
export type StatusComanda = 'aberta' | 'fechada' | 'cancelada';
export type TipoCaixa = 'bar' | 'lavajato';
export type TipoItemComanda = 'venda' | 'gorjeta';
export type PapelUsuario = 'dono' | 'gerente' | 'caixa' | 'garcom';

// Models
export interface Produto {
  id: string;
  inquilino_id: string;
  nome: string;
  sku?: string;
  categoria?: string;
  preco_custo?: number;
  preco_venda: number;
  estoque: number;
  estoque_minimo?: number;
  ativo: boolean;
  criado_em: string;
  unidade_id: string;
}

export interface Comanda {
  id: string;
  inquilino_id: string;
  unidade_id: string;
  codigo: string;
  status: StatusComanda;
  aberto_em: string;
  fechado_em?: string;
  aberto_por: string;
  observacoes?: string;
  total: number;
}

export interface ItemComanda {
  id: string;
  inquilino_id: string;
  unidade_id: string;
  comanda_id: string;
  tipo: TipoItemComanda;
  produto_id?: string;
  quantidade?: number;
  preco_unitario: number;
  recebedor_gorjeta_id?: string;
  total_linha: number;
  criado_em: string;
}

export interface Pagamento {
  id: string;
  inquilino_id: string;
  unidade_id: string;
  caixa_id: string;
  origem_tipo: string;
  origem_id: string;
  metodo: MetodoPagamento;
  valor_bruto: number;
  valor_taxa_cartao: number;
  valor_liquido: number;
  recebido_por: string;
  recebido_em: string;
  observacoes?: string;
  idempotency_key?: string;
}

export interface Caixa {
  id: string;
  inquilino_id: string;
  unidade_id: string;
  nome: string;
  tipo: TipoCaixa;
  ativo: boolean;
  criado_em: string;
}

export interface Unidade {
  id: string;
  inquilino_id: string;
  nome: string;
  codigo?: string;
  endereco?: string;
  ativo: boolean;
  criado_em: string;
}

export interface Perfil {
  id: string;
  inquilino_id?: string;
  email?: string;
  nome_completo?: string;
  papel: PapelUsuario;
  ativo: boolean;
  criado_em: string;
  atualizado_em: string;
  unidade_atual_id?: string;
}

export interface UsuarioUnidade {
  inquilino_id: string;
  unidade_id: string;
  perfil_id: string;
  ativo: boolean;
  criado_em: string;
}

export interface RpcResponse<T> {
  sucesso: boolean;
  dados?: T;
  erro?: {
    codigo: string;
    mensagem: string;
    detalhes?: any;
  };
}

export interface SaldoResponse {
  comanda_id: string;
  total: number;
  pago: number;
  saldo: number;
  quitada: boolean;
}
