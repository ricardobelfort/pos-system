import { Injectable, effect, signal, computed, inject } from '@angular/core';
import { AuthService } from './auth.service';
import { supabase } from './supabase.client';

export interface Contexto {
  papel?: string;
  inquilino_id?: string;
  unidade_atual_id?: string;
}

@Injectable({ providedIn: 'root' })
export class SessionStore {
  private authService = inject(AuthService);
  private contextoLoaded$ = signal(false);

  // Signals
  user$ = signal<any>(null);
  loading$ = signal(true);
  contexto$ = signal<Contexto>({});
  accessToken$ = signal<string | null>(null);

  // Computed
  isAuthenticated$ = computed(() => !!this.user$());
  hasContext$ = computed(
    () => !!this.contexto$().inquilino_id && !!this.contexto$().unidade_atual_id
  );

  constructor() {
    // Inicializar sessão
    this.initializeSession();

    // Efeito: quando user muda, carregar contexto (apenas se não foi carregado na inicialização)
    effect(() => {
      const user = this.user$();
      if (user && !this.contextoLoaded$()) {
        this.loadContexto();
      }
    });

    // Efeito: escutar mudanças de auth
    const sub = this.authService.onAuthStateChange((_event, session) => {
      const prevUserId = this.user$()?.id ?? null;
      const nextUser = session?.user || null;
      const nextUserId = nextUser?.id ?? null;

      this.user$.set(nextUser);
      this.accessToken$.set(session?.access_token || null);

      // When user changes (sign-in/out or switching accounts), clear context and reload it.
      if (prevUserId !== nextUserId) {
        this.contexto$.set({});
        this.contextoLoaded$.set(false);

        if (nextUserId) {
          void this.loadContexto();
        }
      }
    });

    // Cleanup: unsubscribe no destroy (será feito manualmente se necessário)
  }

  private async initializeSession() {
    try {
      const session = await this.authService.getSession();
      this.user$.set(session?.user || null);
      this.accessToken$.set(session?.access_token || null);

      if (session?.user) {
        await this.loadContexto();
        this.contextoLoaded$.set(true);
      }
    } catch (error) {
      console.error('Erro ao inicializar sessão:', error);
    } finally {
      this.loading$.set(false);
    }
  }

  async loadContexto() {
    try {
      const { data } = await supabase.rpc('rpc_contexto');
      if (data?.dados) {
        this.contexto$.set(data.dados);
        this.contextoLoaded$.set(true);
      }
    } catch (error) {
      console.error('Erro ao carregar contexto:', error);
    }
  }

  async setUnidade(unidade_id: string) {
    try {
      const { data } = await supabase.rpc('rpc_set_unidade_atual', {
        p_unidade_id: unidade_id,
      });
      if (data?.sucesso) {
        this.contextoLoaded$.set(false); // Reset flag para recarregar
        await this.loadContexto();
      }
      return data;
    } catch (error) {
      console.error('Erro ao settar unidade:', error);
      throw error;
    }
  }

  async signOut() {
    try {
      await this.authService.signOut();
      this.user$.set(null);
      this.accessToken$.set(null);
      this.contexto$.set({});
      this.contextoLoaded$.set(false);
    } catch (error) {
      console.error('Erro ao deslogar:', error);
      throw error;
    }
  }
}
