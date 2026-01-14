import { Injectable, inject } from '@angular/core';
import { supabase } from '../../core/supabase/supabase.client';
import { Comanda, ItemComanda, RpcResponse, SaldoResponse } from './models';
import { SessionStore } from '../../core/supabase/session.store';

@Injectable({ providedIn: 'root' })
export class ComandaApi {
  private sessionStore = inject(SessionStore);

  async listarComandas(status?: string): Promise<Comanda[]> {
    const contexto = this.sessionStore.contexto$();

    let query = supabase.from('comandas').select('*').eq('inquilino_id', contexto.inquilino_id);

    if (status) {
      query = query.eq('status', status);
    }

    const { data, error } = await query.order('aberto_em', {
      ascending: false,
    });

    if (error) throw error;
    return data || [];
  }

  async getComanda(id: string): Promise<Comanda | null> {
    const contexto = this.sessionStore.contexto$();

    const { data, error } = await supabase
      .from('comandas')
      .select('*')
      .eq('id', id)
      .eq('inquilino_id', contexto.inquilino_id)
      .single();

    if (error) throw error;
    return data;
  }

  async criarComanda(
    codigo: string,
    observacoes?: string
  ): Promise<RpcResponse<{ comanda: Comanda }>> {
    const { data, error } = await supabase.rpc('rpc_comanda_criar', {
      p_codigo: codigo,
      p_observacoes: observacoes || null,
    });

    if (error) throw error;
    return data;
  }

  async adicionarItem(
    comanda_id: string,
    produto_id: string,
    quantidade: number,
    preco_unitario: number
  ): Promise<
    RpcResponse<{
      item: ItemComanda;
      comanda: Comanda;
    }>
  > {
    const { data, error } = await supabase.rpc('rpc_comanda_adicionar_item_venda', {
      p_comanda_id: comanda_id,
      p_produto_id: produto_id,
      p_quantidade: quantidade,
      p_preco_unitario: preco_unitario,
    });

    if (error) throw error;
    return data;
  }

  async fecharComanda(comanda_id: string): Promise<RpcResponse<{ comanda: Comanda }>> {
    const { data, error } = await supabase.rpc('rpc_comanda_fechar', {
      p_comanda_id: comanda_id,
    });

    if (error) throw error;
    return data;
  }

  async reabrirComanda(
    comanda_id: string,
    motivo?: string
  ): Promise<RpcResponse<{ comanda: Comanda; saldo: number }>> {
    const { data, error } = await supabase.rpc('rpc_comanda_reabrir', {
      p_comanda_id: comanda_id,
      p_motivo: motivo || null,
    });

    if (error) throw error;
    return data;
  }

  async getSaldo(comanda_id: string): Promise<SaldoResponse> {
    const { data, error } = await supabase.rpc('rpc_comanda_saldo', {
      p_comanda_id: comanda_id,
    });

    if (error) throw error;

    if (data?.dados) {
      return data.dados;
    }

    throw new Error('Saldo não encontrado');
  }

  async listarItens(comanda_id: string): Promise<ItemComanda[]> {
    const { data, error } = await supabase
      .from('itens_comanda')
      .select('*')
      .eq('comanda_id', comanda_id)
      .order('criado_em');

    if (error) throw error;
    return data || [];
  }
}
