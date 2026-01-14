import { Component, ChangeDetectionStrategy, signal, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SessionStore } from '../../core/supabase/session.store';
import { GlobalUiStore } from '../../core/ui/global-ui.store';
import { supabase } from '../../core/supabase/supabase.client';
import { Unidade } from '../data-access/models';
import { mapErrorToAppError } from '../../core/http/error-mapper';

@Component({
  selector: 'app-select-unit',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div class="max-w-md mx-auto mt-8">
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">Selecionar Unidade</h1>
          <p class="text-gray-600 dark:text-gray-400 mb-6">Escolha a unidade para começar</p>

          @if (isLoading()) {
          <div class="text-center py-8">
            <div
              class="inline-block w-8 h-8 border-4 border-gray-200 dark:border-gray-700 border-t-blue-500 rounded-full animate-spin"
            ></div>
            <p class="text-gray-600 dark:text-gray-400 mt-2">Carregando unidades...</p>
          </div>
          } @else if (unidades().length === 0) {
          <div
            class="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded p-4 text-center"
          >
            <p class="text-yellow-800 dark:text-yellow-200 text-sm">Nenhuma unidade disponível</p>
            <button
              (click)="logout()"
              class="mt-4 px-4 py-2 bg-gray-300 dark:bg-gray-600 text-gray-900 dark:text-white rounded hover:opacity-80 transition"
              type="button"
            >
              Sair
            </button>
          </div>
          } @else {
          <div class="space-y-2">
            @for (unidade of unidades(); track unidade.id) {
            <button
              (click)="selectUnit(unidade.id)"
              [disabled]="selectedUnitId() === unidade.id && isSelecting()"
              class="w-full text-left p-4 border-2 border-gray-300 dark:border-gray-600 rounded-lg hover:border-blue-500 dark:hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition disabled:opacity-50 disabled:cursor-not-allowed"
              type="button"
            >
              <div class="flex items-center justify-between">
                <div>
                  <p class="font-semibold text-gray-900 dark:text-white">
                    {{ unidade.nome }}
                  </p>
                  @if (unidade.codigo) {
                  <p class="text-sm text-gray-600 dark:text-gray-400">
                    {{ unidade.codigo }}
                  </p>
                  }
                </div>
                @if ( selectedUnitId() === unidade.id && isSelecting() ) {
                <span
                  class="inline-block w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"
                ></span>
                }
              </div>
            </button>
            }
          </div>
          }
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectUnitPage {
  private sessionStore = inject(SessionStore);
  private uiStore = inject(GlobalUiStore);
  private router = inject(Router);

  unidades = signal<Unidade[]>([]);
  isLoading = signal(true);
  isSelecting = signal(false);
  selectedUnitId = signal<string | null>(null);

  constructor() {
    effect(() => {
      if (this.sessionStore.isAuthenticated$()) {
        this.loadUnidades();
      }
    });
  }

  private async loadUnidades() {
    this.isLoading.set(true);
    this.uiStore.startLoading();

    try {
      const contexto = this.sessionStore.contexto$();
      if (!contexto.inquilino_id) {
        throw new Error('Inquilino não identificado');
      }

      const { data, error } = await supabase
        .from('unidades')
        .select('*')
        .eq('inquilino_id', contexto.inquilino_id)
        .eq('ativo', true)
        .order('nome');

      if (error) throw error;

      this.unidades.set(data || []);
    } catch (error: any) {
      const appError = mapErrorToAppError(error);
      this.uiStore.showError(appError);
      console.error('Erro ao carregar unidades:', error);
    } finally {
      this.isLoading.set(false);
      this.uiStore.stopLoading();
    }
  }

  async selectUnit(unitId: string) {
    this.selectedUnitId.set(unitId);
    this.isSelecting.set(true);
    this.uiStore.startLoading();

    try {
      const result = await this.sessionStore.setUnidade(unitId);

      if (result?.sucesso || result?.dados?.unidade_atual_id) {
        this.uiStore.showSuccess('Unidade selecionada!');
        this.router.navigate(['/comandas']);
      }
    } catch (error: any) {
      const appError = mapErrorToAppError(error);
      this.uiStore.showError(appError);
      this.selectedUnitId.set(null);
    } finally {
      this.isSelecting.set(false);
      this.uiStore.stopLoading();
    }
  }

  async logout() {
    try {
      await this.sessionStore.signOut();
      this.router.navigate(['/login']);
    } catch (error: any) {
      const appError = mapErrorToAppError(error);
      this.uiStore.showError(appError);
    }
  }
}
