import { Injectable, inject } from '@angular/core';
import { supabase } from '../../core/supabase/supabase.client';
import { Produto } from './models';
import { SessionStore } from '../../core/supabase/session.store';

@Injectable({ providedIn: 'root' })
export class ProdutoApi {
  private sessionStore = inject(SessionStore);

  async searchProdutos(termo: string): Promise<Produto[]> {
    if (termo.length < 3) return [];

    const contexto = this.sessionStore.contexto$();
    if (!contexto.unidade_atual_id || !contexto.inquilino_id) {
      return [];
    }

    const { data, error } = await supabase
      .from('produtos')
      .select(
        'id, inquilino_id, nome, sku, categoria, preco_venda, estoque, ativo, criado_em, unidade_id'
      )
      .eq('ativo', true)
      .eq('inquilino_id', contexto.inquilino_id)
      .eq('unidade_id', contexto.unidade_atual_id)
      .ilike('nome', `%${termo}%`)
      .order('nome')
      .limit(20);

    if (error) throw error;
    return data || [];
  }

  async getProduto(id: string): Promise<Produto | null> {
    const contexto = this.sessionStore.contexto$();

    const { data, error } = await supabase
      .from('produtos')
      .select('*')
      .eq('id', id)
      .eq('inquilino_id', contexto.inquilino_id)
      .single();

    if (error) throw error;
    return data;
  }
}
