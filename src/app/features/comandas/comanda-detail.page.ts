import { Component, ChangeDetectionStrategy, signal, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { LucideAngularModule, FileText, List, Lock, Unlock, CreditCard } from 'lucide-angular';
import { ComandaApi } from '../data-access/comanda.api';
import { PagamentoApi } from '../data-access/pagamento.api';
import { GlobalUiStore } from '../../core/ui/global-ui.store';
import { mapErrorToAppError } from '../../core/http/error-mapper';
import { Comanda, ItemComanda, Pagamento, SaldoResponse } from '../data-access/models';
import { ZardBadgeComponent } from '@/shared/components/badge/badge.component';
import { ZardButtonComponent } from '@/shared/components/button/button.component';
import { ZardCardComponent } from '@/shared/components/card/card.component';
import { ZardLoaderComponent } from '@/shared/components/loader/loader.component';
import { ZardSkeletonComponent } from '@/shared/components/skeleton/skeleton.component';

@Component({
  selector: 'app-comanda-detail',
  standalone: true,
  imports: [
    CommonModule,
    LucideAngularModule,
    ZardBadgeComponent,
    ZardButtonComponent,
    ZardCardComponent,
    ZardLoaderComponent,
    ZardSkeletonComponent,
  ],
  template: `
    <div class="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
      @if (isLoading()) {
      <div class="p-4 max-w-2xl mx-auto space-y-3">
        <z-card class="p-0">
          <div class="p-4 space-y-3">
            <div class="flex items-start justify-between gap-4">
              <div class="space-y-2">
                <z-skeleton class="h-7 w-44" />
                <z-skeleton class="h-4 w-32" />
              </div>
              <z-skeleton class="h-7 w-24 rounded-full" />
            </div>
            <z-skeleton class="h-4 w-full" />
            <z-skeleton class="h-20 w-full" />
          </div>
        </z-card>

        <z-card class="p-0">
          <div class="p-4 space-y-3">
            <z-skeleton class="h-6 w-36" />
            <z-skeleton class="h-4 w-full" />
            <z-skeleton class="h-4 w-5/6" />
            <z-skeleton class="h-4 w-4/6" />
          </div>
        </z-card>

        <div class="flex items-center justify-center gap-3 pt-2 text-sm text-muted-foreground">
          <z-loader class="h-5 w-5" zSize="sm" />
          <span>Carregando...</span>
        </div>
      </div>
      } @else if (comanda()) {
      <div class="p-4 max-w-2xl mx-auto">
        <!-- Header -->
        <z-card class="p-0 mb-4">
          <div class="p-4">
            <div class="flex items-center justify-between mb-4">
              <div>
                <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
                  Comanda {{ comanda()?.codigo }}
                </h1>
              </div>
              <z-badge
                zShape="pill"
                zType="secondary"
                [class]="statusBadgeClass(comanda()?.status)"
              >
                {{ comanda()?.status | titlecase }}
              </z-badge>
            </div>

            @if (comanda()?.observacoes) {
            <p
              class="text-gray-600 dark:text-gray-400 text-sm mb-3 pb-3 border-b border-gray-200 dark:border-gray-700 flex items-center gap-2"
            >
              <i-lucide [img]="FileText" class="w-4 h-4 shrink-0"></i-lucide>
              {{ comanda()?.observacoes }}
            </p>
            }

            <!-- Saldo -->
            @if (saldo()) {
            <div
              class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded p-3"
            >
              <p class="text-sm text-gray-600 dark:text-gray-400 mb-2">
                Total:
                <span class="font-bold text-gray-900 dark:text-white"
                  >R$ {{ saldo()?.total | number : '1.2-2' }}</span
                >
              </p>
              <p class="text-sm text-gray-600 dark:text-gray-400 mb-2">
                Pago:
                <span class="font-bold text-green-600 dark:text-green-400"
                  >R$ {{ saldo()?.pago | number : '1.2-2' }}</span
                >
              </p>
              <p
                class="text-sm font-bold"
                [class.text-green-600]="saldo()?.saldo === 0"
                [class.text-red-600]="(saldo()?.saldo || 0) > 0"
              >
                Saldo: R$ {{ saldo()?.saldo | number : '1.2-2' }}
              </p>
            </div>
            }
          </div>
        </z-card>

        <!-- Items -->
        <z-card class="p-0 mb-4">
          <div class="p-4">
            <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Itens ({{ itens().length }})
            </h2>

            @if (itens().length === 0) {
            <p class="text-gray-600 dark:text-gray-400 text-center py-4">Nenhum item adicionado</p>
            } @else {
            <div class="space-y-2">
              @for (item of itens(); track item.id) {
              <div
                class="flex justify-between items-center pb-2 border-b border-gray-200 dark:border-gray-700 last:border-0"
              >
                <div class="flex-1">
                  <p class="font-semibold text-gray-900 dark:text-white">
                    {{ item.tipo | titlecase }}
                  </p>
                  <p class="text-sm text-gray-600 dark:text-gray-400">
                    Qtd: {{ item.quantidade || '-' }} × R$
                    {{ item.preco_unitario | number : '1.2-2' }}
                  </p>
                </div>
                <p class="font-bold text-gray-900 dark:text-white text-right">
                  R$ {{ item.total_linha | number : '1.2-2' }}
                </p>
              </div>
              }
            </div>
            }
          </div>
        </z-card>

        <!-- Add item component -->
        @if (comanda()?.status === 'aberta') {
        <z-card class="p-0 mb-4">
          <div class="p-4">
            <p
              class="text-gray-600 dark:text-gray-400 text-center py-4 flex items-center justify-center gap-2"
            >
              <i-lucide [img]="List" class="w-4 h-4"></i-lucide>
              Adicionar itens via página /comandas/[id]/items
            </p>
          </div>
        </z-card>
        }

        <!-- Pagamentos -->
        <z-card class="p-0 mb-4">
          <div class="p-4">
            <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Pagamentos ({{ pagamentos().length }})
            </h2>

            @if (pagamentos().length === 0) {
            <p class="text-gray-600 dark:text-gray-400 text-center py-4">
              Nenhum pagamento registrado
            </p>
            } @else {
            <div class="space-y-2">
              @for (pag of pagamentos(); track pag.id) {
              <div
                class="flex justify-between items-center pb-2 border-b border-gray-200 dark:border-gray-700 last:border-0"
              >
                <div>
                  <p class="font-semibold text-gray-900 dark:text-white">
                    {{ pag.metodo | titlecase }}
                  </p>
                  <p class="text-xs text-gray-600 dark:text-gray-400">
                    {{ pag.recebido_em | date : 'dd/MM HH:mm' }}
                  </p>
                </div>
                <div class="text-right">
                  <p class="font-bold text-gray-900 dark:text-white">
                    R$ {{ pag.valor_liquido | number : '1.2-2' }}
                  </p>
                  @if (pag.valor_taxa_cartao > 0) {
                  <p class="text-xs text-red-600 dark:text-red-400">
                    Taxa: R$ {{ pag.valor_taxa_cartao | number : '1.2-2' }}
                  </p>
                  }
                </div>
              </div>
              }
            </div>
            }
          </div>
        </z-card>

        <!-- Ações -->
        <div class="space-y-3">
          @if (comanda()?.status === 'aberta' && (saldo()?.saldo || 0) > 0) {
          <button
            (click)="irParaPagamento()"
            z-button
            [zFull]="true"
            class="justify-center bg-emerald-600 text-white hover:bg-emerald-700"
            type="button"
          >
            <i-lucide [img]="CreditCard" class="w-5 h-5"></i-lucide>
            Registrar Pagamento (R$ {{ saldo()?.saldo | number : '1.2-2' }})
          </button>

          <button
            (click)="fecharComanda()"
            z-button
            zType="destructive"
            [zFull]="true"
            class="justify-center"
            type="button"
          >
            <i-lucide [img]="Lock" class="w-5 h-5"></i-lucide>
            Fechar Comanda
          </button>
          } @if (comanda()?.status === 'fechada' && (saldo()?.saldo || 0) > 0) {
          <button
            (click)="reabrirComanda()"
            z-button
            zType="secondary"
            [zFull]="true"
            class="justify-center"
            type="button"
          >
            <i-lucide [img]="Unlock" class="w-5 h-5"></i-lucide>
            Reabrir Comanda
          </button>
          }
        </div>
      </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComandaDetailPage {
  private comandaApi = inject(ComandaApi);
  private pagamentoApi = inject(PagamentoApi);
  private uiStore = inject(GlobalUiStore);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  comanda = signal<Comanda | null>(null);
  itens = signal<ItemComanda[]>([]);
  pagamentos = signal<Pagamento[]>([]);
  saldo = signal<SaldoResponse | null>(null);
  isLoading = signal(true);

  protected statusBadgeClass(status?: string | null): string {
    if (status === 'aberta') {
      return 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900/30 dark:text-emerald-200';
    }

    if (status === 'fechada') {
      return 'bg-rose-100 text-rose-900 dark:bg-rose-900/30 dark:text-rose-200';
    }

    return 'bg-muted text-muted-foreground';
  }

  constructor() {
    effect(() => {
      const id = this.route.snapshot.paramMap.get('id');
      if (id) {
        this.loadComanda(id);
      }
    });
  }

  private async loadComanda(id: string) {
    this.isLoading.set(true);
    this.uiStore.startLoading();

    try {
      const [comanda, itens, pagamentos, saldo] = await Promise.all([
        this.comandaApi.getComanda(id),
        this.comandaApi.listarItens(id),
        this.pagamentoApi.listarPagamentos('comanda', id),
        this.comandaApi.getSaldo(id),
      ]);

      this.comanda.set(comanda);
      this.itens.set(itens);
      this.pagamentos.set(pagamentos);
      this.saldo.set(saldo);
    } catch (error: any) {
      const appError = mapErrorToAppError(error);
      this.uiStore.showError(appError);
    } finally {
      this.isLoading.set(false);
      this.uiStore.stopLoading();
    }
  }

  async fecharComanda() {
    const id = this.comanda()?.id;
    if (!id) return;

    this.uiStore.startLoading();

    try {
      const result = await this.comandaApi.fecharComanda(id);

      if (result.sucesso) {
        this.uiStore.showSuccess('Comanda fechada com sucesso!');
        this.loadComanda(id);
      }
    } catch (error: any) {
      const appError = mapErrorToAppError(error);
      this.uiStore.showError(appError);
    } finally {
      this.uiStore.stopLoading();
    }
  }

  async reabrirComanda() {
    const id = this.comanda()?.id;
    if (!id) return;

    const motivo = prompt('Motivo da reabertura (opcional):');

    this.uiStore.startLoading();

    try {
      const result = await this.comandaApi.reabrirComanda(id, motivo || undefined);

      if (result.sucesso) {
        this.uiStore.showSuccess('Comanda reaberta!');
        this.loadComanda(id);
      }
    } catch (error: any) {
      const appError = mapErrorToAppError(error);
      this.uiStore.showError(appError);
    } finally {
      this.uiStore.stopLoading();
    }
  }

  irParaPagamento() {
    const id = this.comanda()?.id;
    if (id) {
      this.router.navigate(['/comandas', id, 'pay']);
    }
  }

  protected readonly FileText = FileText;
  protected readonly List = List;
  protected readonly Lock = Lock;
  protected readonly Unlock = Unlock;
  protected readonly CreditCard = CreditCard;
}
