export interface AppError {
  codigo: string;
  mensagem: string;
  detalhes?: any;
  httpStatus?: number;
}

export function mapErrorToAppError(error: any): AppError {
  // Erro da RPC (JSON estruturado)
  if (error?.response?.data?.dados?.erro) {
    const err = error.response.data.dados.erro;
    return {
      codigo: err.codigo || 'ERRO_DESCONHECIDO',
      mensagem: err.mensagem || 'Ocorreu um erro',
      detalhes: err.detalhes,
    };
  }

  // Erro Supabase (PostgreSQL)
  if (error?.message?.includes('UNIQUE')) {
    return {
      codigo: 'DUPLICADO',
      mensagem: 'Dados duplicados. Tente novamente com outras informações.',
      httpStatus: 409,
    };
  }

  if (error?.code === '23505') {
    return {
      codigo: 'DUPLICADO',
      mensagem: 'Dados duplicados.',
      httpStatus: 409,
    };
  }

  // Erro de autenticação
  if (error?.status === 401 || error?.code === 'PGJWT') {
    return {
      codigo: 'NAO_AUTENTICADO',
      mensagem: 'Você foi desconectado. Faça login novamente.',
      httpStatus: 401,
    };
  }

  // Erro de permissão
  if (error?.status === 403) {
    return {
      codigo: 'SEM_PERMISSAO',
      mensagem: 'Você não tem permissão para esta ação.',
      httpStatus: 403,
    };
  }

  // Erro genérico
  return {
    codigo: 'ERRO_DESCONHECIDO',
    mensagem: error?.message || 'Ocorreu um erro inesperado',
    detalhes: error,
  };
}

export const ERROR_MESSAGES: { [key: string]: string } = {
  CONTEXTO_INVALIDO: 'Contexto de usuário inválido. Selecione uma unidade.',
  ONBOARDING_PENDENTE: 'Complete seu perfil antes de continuar.',
  SEM_PERMISSAO: 'Você não tem permissão para esta ação.',
  DADOS_INVALIDOS: 'Dados inválidos. Verifique as informações.',
  NAO_ENCONTRADO: 'Recurso não encontrado.',
  REGRA_NEGOCIO: 'Operação não permitida pelas regras de negócio.',
  PRODUTO_INEXISTENTE: 'Produto não encontrado ou inativo.',
  ESTOQUE_INSUFICIENTE: 'Estoque insuficiente para este produto.',
  COMANDA_FECHADA: 'Comanda já está fechada.',
  COMANDA_QUITADA: 'Comanda já está quitada.',
  NAO_AUTENTICADO: 'Você precisa fazer login.',
  DUPLICADO: 'Operação duplicada.',
  ERRO_DESCONHECIDO: 'Erro desconhecido. Tente novamente.',
};
