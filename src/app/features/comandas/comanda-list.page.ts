import { Component, ChangeDetectionStrategy, signal, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ComandaApi } from '../data-access/comanda.api';
import { GlobalUiStore } from '../../core/ui/global-ui.store';
import { mapErrorToAppError } from '../../core/http/error-mapper';
import { Comanda, SaldoResponse } from '../data-access/models';
import { SessionStore } from '../../core/supabase/session.store';

@Component({
  selector: 'app-comanda-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 pb-20">
      <div class="max-w-2xl mx-auto">
        <!-- Header -->
        <div class="mb-6">
          <h1 class="text-3xl font-bold text-gray-900 dark:text-white">Comandas</h1>
          <p class="text-gray-600 dark:text-gray-400 text-sm mt-1">Gerenciar e fechar comandas</p>
        </div>

        <!-- Filtros -->
        <div class="flex gap-2 mb-6 overflow-x-auto pb-2">
          <button
            (click)="filterByStatus(null)"
            [class.bg-blue-600]="filterStatus() === null"
            [class.bg-gray-300]="filterStatus() !== null"
            [class.text-white]="filterStatus() === null"
            [class.text-gray-900]="filterStatus() !== null"
            class="px-4 py-2 rounded-lg whitespace-nowrap font-medium transition"
            type="button"
          >
            Todas
          </button>
          <button
            (click)="filterByStatus('aberta')"
            [class.bg-green-600]="filterStatus() === 'aberta'"
            [class.bg-gray-300]="filterStatus() !== 'aberta'"
            [class.text-white]="filterStatus() === 'aberta'"
            [class.text-gray-900]="filterStatus() !== 'aberta'"
            class="px-4 py-2 rounded-lg whitespace-nowrap font-medium transition"
            type="button"
          >
            Abertas
          </button>
          <button
            (click)="filterByStatus('fechada')"
            [class.bg-red-600]="filterStatus() === 'fechada'"
            [class.bg-gray-300]="filterStatus() !== 'fechada'"
            [class.text-white]="filterStatus() === 'fechada'"
            [class.text-gray-900]="filterStatus() !== 'fechada'"
            class="px-4 py-2 rounded-lg whitespace-nowrap font-medium transition"
            type="button"
          >
            Fechadas
          </button>
        </div>

        <!-- Loading -->
        @if (isLoading()) {
        <div class="text-center py-12">
          <div
            class="inline-block w-8 h-8 border-4 border-gray-200 dark:border-gray-700 border-t-blue-500 rounded-full animate-spin"
          ></div>
          <p class="text-gray-600 dark:text-gray-400 mt-4">Carregando...</p>
        </div>
        } @else if (comandas().length === 0) {
        <div
          class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-8 text-center"
        >
          <p class="text-blue-800 dark:text-blue-200 mb-4">Nenhuma comanda encontrada</p>
          <button
            (click)="criarNovaComanda()"
            class="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
            type="button"
          >
            + Nova Comanda
          </button>
        </div>
        } @else {
        <div class="space-y-3 mb-6">
          @for (comanda of comandas(); track comanda.id) {
          <div
            class="bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-lg p-4 cursor-pointer hover:border-blue-500 dark:hover:border-blue-400 transition"
            (click)="abrirComanda(comanda.id)"
            role="button"
            tabindex="0"
            [attr.aria-label]="'Comanda ' + comanda.codigo + ', status ' + comanda.status"
          >
            <div class="flex items-center justify-between mb-2">
              <h3 class="font-bold text-gray-900 dark:text-white text-lg">
                Comanda {{ comanda.codigo }}
              </h3>
              <div class="flex gap-2">
                <span
                  [class.bg-green-100]="comanda.status === 'aberta'"
                  [class.bg-red-100]="comanda.status === 'fechada'"
                  [class.text-green-800]="comanda.status === 'aberta'"
                  [class.text-red-800]="comanda.status === 'fechada'"
                  class="dark:bg-gray-700 dark:text-gray-200 px-3 py-1 rounded text-xs font-semibold"
                >
                  {{ comanda.status | titlecase }}
                </span>
                @if ((getSaldo(comanda.id)?.saldo ?? 0) > 0) {
                <span
                  class="bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200 px-3 py-1 rounded text-xs font-semibold"
                >
                  Pagto pendente
                </span>
                }
              </div>
            </div>

            <div class="flex justify-between items-end text-sm text-gray-600 dark:text-gray-400">
              <div>
                @if (comanda.observacoes) {
                <p class="text-xs text-gray-500 dark:text-gray-500 mb-1">
                  {{ comanda.observacoes }}
                </p>
                }
                <p class="text-xs">
                  Aberto em
                  {{ comanda.aberto_em | date : 'HH:mm' }}
                </p>
              </div>
              <div class="text-right">
                <p class="font-semibold text-gray-900 dark:text-white text-lg">
                  R$ {{ comanda.total | number : '1.2-2' }}
                </p>
                @if (getSaldo(comanda.id)) {
                <p
                  class="text-xs"
                  [class.text-green-600]="getSaldo(comanda.id)?.saldo === 0"
                  [class.text-red-600]="(getSaldo(comanda.id)?.saldo || 0) > 0"
                >
                  Saldo: R$ {{ getSaldo(comanda.id)?.saldo | number : '1.2-2' }}
                </p>
                }
              </div>
            </div>
          </div>
          }
        </div>

        <!-- Botão flutuante nova comanda -->
        <button
          (click)="criarNovaComanda()"
          class="fixed bottom-6 right-6 w-16 h-16 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg flex items-center justify-center text-2xl font-bold transition"
          type="button"
          aria-label="Nova comanda"
        >
          +
        </button>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComandaListPage {
  private comandaApi = inject(ComandaApi);
  private uiStore = inject(GlobalUiStore);
  private router = inject(Router);
  private sessionStore = inject(SessionStore);

  comandas = signal<Comanda[]>([]);
  isLoading = signal(true);
  filterStatus = signal<string | null>(null);
  saldosCache = signal<Map<string, SaldoResponse>>(new Map());

  constructor() {
    effect(() => {
      if (this.sessionStore.hasContext$()) {
        this.loadComandas();
      }
    });
  }

  private async loadComandas() {
    this.isLoading.set(true);
    this.uiStore.startLoading();

    try {
      const status = this.filterStatus();
      const comandas = await this.comandaApi.listarComandas(status || undefined);
      this.comandas.set(comandas);

      // Carregar saldos
      for (const comanda of comandas) {
        this.loadSaldo(comanda.id);
      }
    } catch (error: any) {
      const appError = mapErrorToAppError(error);
      this.uiStore.showError(appError);
    } finally {
      this.isLoading.set(false);
      this.uiStore.stopLoading();
    }
  }

  private async loadSaldo(comanda_id: string) {
    try {
      const saldo = await this.comandaApi.getSaldo(comanda_id);
      this.saldosCache.update((map) => {
        map.set(comanda_id, saldo);
        return new Map(map);
      });
    } catch (error) {
      console.error('Erro ao carregar saldo:', error);
    }
  }

  filterByStatus(status: string | null) {
    this.filterStatus.set(status);
    this.loadComandas();
  }

  getSaldo(comanda_id: string) {
    return this.saldosCache().get(comanda_id);
  }

  abrirComanda(comanda_id: string) {
    this.router.navigate(['/comandas', comanda_id]);
  }

  criarNovaComanda() {
    // TODO: Abrir modal/página para criar nova comanda
    // Por enquanto, mostrar um prompt
    const codigo = prompt('Código da comanda (ex: MESA-01):');
    if (!codigo) return;

    const observacoes = prompt('Observações (opcional - ex: Mesa do João, Pulseira 45):');

    this.executarCriarComanda(codigo, observacoes || undefined);
  }

  private async executarCriarComanda(codigo: string, observacoes?: string) {
    this.uiStore.startLoading();

    try {
      const result = await this.comandaApi.criarComanda(codigo, observacoes);

      if (result.sucesso) {
        this.uiStore.showSuccess('Comanda criada com sucesso!');
        this.loadComandas();
      }
    } catch (error: any) {
      const appError = mapErrorToAppError(error);
      this.uiStore.showError(appError);
    } finally {
      this.uiStore.stopLoading();
    }
  }
}
