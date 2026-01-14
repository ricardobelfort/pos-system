import { Injectable, inject } from '@angular/core';
import { supabase } from '../../core/supabase/supabase.client';
import { Pagamento, RpcResponse, MetodoPagamento, TipoCaixa } from './models';
import { SessionStore } from '../../core/supabase/session.store';

@Injectable({ providedIn: 'root' })
export class PagamentoApi {
  private sessionStore = inject(SessionStore);

  async registrarPagamento(
    origem_tipo: string,
    origem_id: string,
    caixa_tipo: TipoCaixa,
    metodo: MetodoPagamento,
    valor_bruto: number,
    valor_taxa_cartao: number,
    observacoes?: string,
    idempotency_key?: string
  ): Promise<RpcResponse<{ pagamento: Pagamento; idempotente: boolean }>> {
    const { data, error } = await supabase.rpc('rpc_registrar_pagamento', {
      p_origem_tipo: origem_tipo,
      p_origem_id: origem_id,
      p_caixa_tipo: caixa_tipo,
      p_metodo: metodo,
      p_valor_bruto: valor_bruto,
      p_valor_taxa_cartao: valor_taxa_cartao,
      p_observacoes: observacoes || null,
      p_idempotency_key: idempotency_key || null,
    });

    if (error) throw error;
    return data;
  }

  async listarPagamentos(origem_tipo: string, origem_id: string): Promise<Pagamento[]> {
    const contexto = this.sessionStore.contexto$();

    const { data, error } = await supabase
      .from('pagamentos')
      .select('*')
      .eq('origem_tipo', origem_tipo)
      .eq('origem_id', origem_id)
      .eq('inquilino_id', contexto.inquilino_id)
      .order('recebido_em', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async listarPagamentosPorCaixa(caixa_id: string): Promise<Pagamento[]> {
    const contexto = this.sessionStore.contexto$();

    const { data, error } = await supabase
      .from('pagamentos')
      .select('*')
      .eq('caixa_id', caixa_id)
      .eq('inquilino_id', contexto.inquilino_id)
      .order('recebido_em', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async listarPagamentosPorMetodo(metodo: MetodoPagamento): Promise<Pagamento[]> {
    const contexto = this.sessionStore.contexto$();

    const { data, error } = await supabase
      .from('pagamentos')
      .select('*')
      .eq('metodo', metodo)
      .eq('inquilino_id', contexto.inquilino_id)
      .order('recebido_em', { ascending: false });

    if (error) throw error;
    return data || [];
  }
}
