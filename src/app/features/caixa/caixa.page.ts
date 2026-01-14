import { Component, ChangeDetectionStrategy, signal, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, DollarSign, CreditCard, Zap, FileText, Wallet } from 'lucide-angular';
import { GlobalUiStore } from '../../core/ui/global-ui.store';
import { mapErrorToAppError } from '../../core/http/error-mapper';
import { PagamentoApi } from '../data-access/pagamento.api';
import { Pagamento } from '../data-access/models';

@Component({
  selector: 'app-caixa',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div class="max-w-4xl mx-auto">
        <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-6">Caixa</h1>

        <!-- Filtros -->
        <div class="flex gap-2 mb-6 overflow-x-auto pb-2">
          <button
            (click)="filterByMetodo(null)"
            [class.bg-blue-600]="filterMetodo() === null"
            [class.bg-gray-300]="filterMetodo() !== null"
            [class.text-white]="filterMetodo() === null"
            [class.text-gray-900]="filterMetodo() !== null"
            class="px-4 py-2 rounded-lg whitespace-nowrap font-medium transition"
            type="button"
          >
            Todos
          </button>
          <button
            (click)="filterByMetodo('dinheiro')"
            [class.bg-green-600]="filterMetodo() === 'dinheiro'"
            [class.bg-gray-300]="filterMetodo() !== 'dinheiro'"
            [class.text-white]="filterMetodo() === 'dinheiro'"
            [class.text-gray-900]="filterMetodo() !== 'dinheiro'"
            class="px-4 py-2 rounded-lg whitespace-nowrap font-medium transition flex items-center gap-2"
            type="button"
          >
            <i-lucide [img]="DollarSign" class="w-4 h-4"></i-lucide>
            Dinheiro
          </button>
          <button
            (click)="filterByMetodo('cartao')"
            [class.bg-yellow-600]="filterMetodo() === 'cartao'"
            [class.bg-gray-300]="filterMetodo() !== 'cartao'"
            [class.text-white]="filterMetodo() === 'cartao'"
            [class.text-gray-900]="filterMetodo() !== 'cartao'"
            class="px-4 py-2 rounded-lg whitespace-nowrap font-medium transition flex items-center gap-2"
            type="button"
          >
            <i-lucide [img]="CreditCard" class="w-4 h-4"></i-lucide>
            Cartão
          </button>
          <button
            (click)="filterByMetodo('pix')"
            [class.bg-purple-600]="filterMetodo() === 'pix'"
            [class.bg-gray-300]="filterMetodo() !== 'pix'"
            [class.text-white]="filterMetodo() === 'pix'"
            [class.text-gray-900]="filterMetodo() !== 'pix'"
            class="px-4 py-2 rounded-lg whitespace-nowrap font-medium transition flex items-center gap-2"
            type="button"
          >
            <i-lucide [img]="Zap" class="w-4 h-4"></i-lucide>
            PIX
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
        } @else if (pagamentos().length === 0) {
        <div
          class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-8 text-center"
        >
          <p class="text-blue-800 dark:text-blue-200">Nenhum pagamento encontrado</p>
        </div>
        } @else {
        <!-- Resumo -->
        <div class="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          <div class="bg-white dark:bg-gray-800 rounded-lg p-4">
            <p class="text-xs text-gray-600 dark:text-gray-400 mb-1">Total</p>
            <p class="text-2xl font-bold text-gray-900 dark:text-white">
              R$ {{ totalPagamentos | number : '1.2-2' }}
            </p>
            <p class="text-xs text-gray-500 dark:text-gray-500 mt-1">
              {{ pagamentos().length }} pagtos
            </p>
          </div>

          <div class="bg-white dark:bg-gray-800 rounded-lg p-4">
            <p class="text-xs text-gray-600 dark:text-gray-400 mb-1">Valor Líquido</p>
            <p class="text-2xl font-bold text-green-600 dark:text-green-400">
              R$ {{ totalLiquido | number : '1.2-2' }}
            </p>
          </div>

          <div class="bg-white dark:bg-gray-800 rounded-lg p-4">
            <p class="text-xs text-gray-600 dark:text-gray-400 mb-1">Taxas</p>
            <p class="text-2xl font-bold text-red-600 dark:text-red-400">
              R$ {{ totalTaxas | number : '1.2-2' }}
            </p>
          </div>
        </div>

        <!-- Lista de pagamentos -->
        <div class="space-y-3">
          @for (pag of pagamentos(); track pag.id) {
          <div
            class="bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-lg p-4"
          >
            <div class="flex items-center justify-between mb-2">
              <div>
                <p class="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <i-lucide [img]="getMetodoIcon(pag.metodo)" class="w-4 h-4"></i-lucide>
                  {{ pag.metodo | titlecase }}
                </p>
                <p class="text-sm text-gray-600 dark:text-gray-400">
                  {{ pag.recebido_em | date : 'dd/MM HH:mm' }}
                </p>
              </div>
              <div class="text-right">
                <p class="text-lg font-bold text-gray-900 dark:text-white">
                  R$ {{ pag.valor_liquido | number : '1.2-2' }}
                </p>
                @if (pag.valor_taxa_cartao > 0) {
                <p class="text-xs text-red-600 dark:text-red-400">
                  Taxa: R$ {{ pag.valor_taxa_cartao | number : '1.2-2' }}
                </p>
                }
              </div>
            </div>

            @if (pag.observacoes) {
            <p class="text-xs text-gray-600 dark:text-gray-400 mt-2 flex items-center gap-2">
              <i-lucide [img]="FileText" class="w-4 h-4"></i-lucide>
              {{ pag.observacoes }}
            </p>
            }
          </div>
          }
        </div>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CaixaPage {
  private pagamentoApi = inject(PagamentoApi);
  private uiStore = inject(GlobalUiStore);

  pagamentos = signal<Pagamento[]>([]);
  isLoading = signal(true);
  filterMetodo = signal<string | null>(null);

  get totalPagamentos() {
    return this.pagamentos().reduce((sum, p) => sum + p.valor_bruto, 0);
  }

  get totalTaxas() {
    return this.pagamentos().reduce((sum, p) => sum + p.valor_taxa_cartao, 0);
  }

  get totalLiquido() {
    return this.pagamentos().reduce((sum, p) => sum + p.valor_liquido, 0);
  }

  constructor() {
    effect(() => {
      this.loadPagamentos();
    });
  }

  private async loadPagamentos() {
    this.isLoading.set(true);
    this.uiStore.startLoading();

    try {
      const metodo = this.filterMetodo();

      let pagamentos: Pagamento[] = [];

      if (metodo) {
        pagamentos = await this.pagamentoApi.listarPagamentosPorMetodo(metodo as any);
      } else {
        // TODO: Implement endpoint para listar todos os pagamentos da unidade
        // Por enquanto, buscar por cada método
        const [dinheiro, cartao, pix, outro] = await Promise.all([
          this.pagamentoApi.listarPagamentosPorMetodo('dinheiro').catch(() => []),
          this.pagamentoApi.listarPagamentosPorMetodo('cartao').catch(() => []),
          this.pagamentoApi.listarPagamentosPorMetodo('pix').catch(() => []),
          this.pagamentoApi.listarPagamentosPorMetodo('outro').catch(() => []),
        ]);

        pagamentos = [...dinheiro, ...cartao, ...pix, ...outro].sort(
          (a, b) => new Date(b.recebido_em).getTime() - new Date(a.recebido_em).getTime()
        );
      }

      this.pagamentos.set(pagamentos);
    } catch (error: any) {
      const appError = mapErrorToAppError(error);
      this.uiStore.showError(appError);
    } finally {
      this.isLoading.set(false);
      this.uiStore.stopLoading();
    }
  }

  filterByMetodo(metodo: string | null) {
    this.filterMetodo.set(metodo);
    this.loadPagamentos();
  }

  getMetodoIcon(metodo: string): any {
    switch (metodo) {
      case 'dinheiro':
        return this.DollarSign;
      case 'cartao':
        return this.CreditCard;
      case 'pix':
        return this.Zap;
      case 'outro':
        return this.FileText;
      default:
        return this.Wallet;
    }
  }

  protected readonly DollarSign = DollarSign;
  protected readonly CreditCard = CreditCard;
  protected readonly Zap = Zap;
  protected readonly FileText = FileText;
  protected readonly Wallet = Wallet;
}
