import { Component, ChangeDetectionStrategy, signal, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ZardButtonComponent } from '@/shared/components/button/button.component';
import { ZardInputDirective } from '@/shared/components/input/input.directive';
import { ZardSelectComponent } from '@/shared/components/select/select.component';
import { ZardSelectItemComponent } from '@/shared/components/select/select-item.component';
import { ZardCardComponent } from '@/shared/components/card/card.component';
import { ZardSkeletonComponent } from '@/shared/components/skeleton/skeleton.component';
import { ZardLoaderComponent } from '@/shared/components/loader/loader.component';
import { ComandaApi } from '../data-access/comanda.api';
import { PagamentoApi } from '../data-access/pagamento.api';
import { GlobalUiStore } from '../../core/ui/global-ui.store';
import { mapErrorToAppError } from '../../core/http/error-mapper';
import { Comanda, MetodoPagamento, SaldoResponse } from '../data-access/models';

@Component({
  selector: 'app-pay',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ZardButtonComponent,
    ZardInputDirective,
    ZardSelectComponent,
    ZardSelectItemComponent,
    ZardCardComponent,
    ZardSkeletonComponent,
    ZardLoaderComponent,
  ],
  template: `
    <div class="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 pb-20">
      <div class="max-w-2xl mx-auto">
        @if (comanda() && saldo()) {
        <z-card class="p-0">
          <div class="p-6">
            <h1 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Registrar Pagamento
            </h1>
            <p class="text-gray-600 dark:text-gray-400 mb-6">Comanda {{ comanda()?.codigo }}</p>

            <!-- Resumo -->
            <div
              class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded p-4 mb-6"
            >
              <div class="grid grid-cols-3 gap-4">
                <div>
                  <p class="text-xs text-gray-600 dark:text-gray-400">Total</p>
                  <p class="text-lg font-bold text-gray-900 dark:text-white">
                    R$ {{ saldo()?.total | number : '1.2-2' }}
                  </p>
                </div>
                <div>
                  <p class="text-xs text-gray-600 dark:text-gray-400">Pago</p>
                  <p class="text-lg font-bold text-green-600 dark:text-green-400">
                    R$ {{ saldo()?.pago | number : '1.2-2' }}
                  </p>
                </div>
                <div>
                  <p class="text-xs text-gray-600 dark:text-gray-400">Saldo</p>
                  <p class="text-lg font-bold text-red-600 dark:text-red-400">
                    R$ {{ saldo()?.saldo | number : '1.2-2' }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Formulário de pagamento -->
            <form [formGroup]="paymentForm" (ngSubmit)="onSubmit()" class="space-y-4">
              <!-- Método -->
              <div class="space-y-2">
                <label
                  for="metodo"
                  class="block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Método de Pagamento
                </label>
                <z-select
                  id="metodo"
                  formControlName="metodo"
                  class="w-full"
                  zPlaceholder="Selecione..."
                >
                  <z-select-item zValue="dinheiro">Dinheiro</z-select-item>
                  <z-select-item zValue="cartao">Cartão</z-select-item>
                  <z-select-item zValue="pix">PIX</z-select-item>
                  <z-select-item zValue="outro">Outro</z-select-item>
                </z-select>
              </div>

              <!-- Valor -->
              <div class="space-y-2">
                <label
                  for="valor"
                  class="block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Valor a Receber
                </label>
                <div class="relative">
                  <span class="absolute left-3 top-2 text-gray-600 dark:text-gray-400 font-bold">
                    R$
                  </span>
                  <input
                    id="valor"
                    type="number"
                    formControlName="valor_bruto"
                    z-input
                    class="w-full pl-10"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
                @if (valor_bruto.invalid && valor_bruto.touched) {
                <p class="text-sm text-red-600 dark:text-red-400">Valor inválido</p>
                } @if ((valor_bruto.value || 0) > (saldo()?.saldo || 0)) {
                <p class="text-sm text-red-600 dark:text-red-400">Valor excede o saldo</p>
                }
              </div>

              <!-- Taxa cartão (condicional) -->
              @if (metodo.value === 'cartao') {
              <div class="space-y-2">
                <label
                  for="taxa"
                  class="block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Taxa do Cartão (%)
                </label>
                <div class="relative">
                  <input
                    id="taxa"
                    type="number"
                    formControlName="taxa_percentual"
                    z-input
                    class="w-full"
                    placeholder="0"
                    min="0"
                    step="0.01"
                  />
                  <span class="absolute right-3 top-2 text-gray-600 dark:text-gray-400"> % </span>
                </div>
                @if ((taxa_percentual.value || 0) > 0) {
                <p class="text-xs text-gray-600 dark:text-gray-400">
                  Taxa: R$
                  {{
                    (valor_bruto.value || 0) * ((taxa_percentual.value || 0) / 100)
                      | number : '1.2-2'
                  }}
                </p>
                }
              </div>
              }

              <!-- Resumo de valores -->
              <div class="bg-gray-100 dark:bg-gray-700 rounded p-3 space-y-1 text-sm">
                <div class="flex justify-between">
                  <span class="text-gray-600 dark:text-gray-400">Valor bruto:</span>
                  <span class="font-semibold text-gray-900 dark:text-white">
                    R$ {{ valor_bruto.value | number : '1.2-2' }}
                  </span>
                </div>
                @if (valor_taxa > 0) {
                <div class="flex justify-between">
                  <span class="text-gray-600 dark:text-gray-400">Taxa:</span>
                  <span class="font-semibold text-red-600 dark:text-red-400">
                    -R$ {{ valor_taxa | number : '1.2-2' }}
                  </span>
                </div>
                }
                <div
                  class="flex justify-between border-t border-gray-300 dark:border-gray-600 pt-1 mt-1"
                >
                  <span class="font-bold text-gray-900 dark:text-white">Valor líquido:</span>
                  <span class="text-lg font-bold text-green-600 dark:text-green-400">
                    R$ {{ valor_liquido | number : '1.2-2' }}
                  </span>
                </div>
              </div>

              <!-- Observações -->
              <div class="space-y-2">
                <label for="obs" class="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Observações (opcional)
                </label>
                <textarea
                  id="obs"
                  formControlName="observacoes"
                  z-input
                  class="w-full"
                  placeholder="ex: Autorização 123456"
                  rows="2"
                ></textarea>
              </div>

              <!-- Botões -->
              <div class="flex gap-3">
                <button
                  type="button"
                  (click)="goBack()"
                  z-button
                  zType="outline"
                  class="flex-1 justify-center"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  z-button
                  zType="default"
                  [zFull]="true"
                  [zLoading]="isSubmitting()"
                  [zDisabled]="paymentForm.invalid || isSubmitting()"
                  class="flex-1 justify-center"
                >
                  Confirmar Pagamento
                </button>
              </div>
            </form>
          </div>
        </z-card>
        } @else {
        <div class="space-y-3">
          <z-card class="p-0">
            <div class="p-6 space-y-4">
              <div class="space-y-2">
                <z-skeleton class="h-7 w-56" />
                <z-skeleton class="h-4 w-40" />
              </div>

              <div class="grid grid-cols-3 gap-4">
                <div class="space-y-2">
                  <z-skeleton class="h-3 w-14" />
                  <z-skeleton class="h-6 w-20" />
                </div>
                <div class="space-y-2">
                  <z-skeleton class="h-3 w-14" />
                  <z-skeleton class="h-6 w-20" />
                </div>
                <div class="space-y-2">
                  <z-skeleton class="h-3 w-14" />
                  <z-skeleton class="h-6 w-20" />
                </div>
              </div>

              <div class="space-y-3">
                <z-skeleton class="h-4 w-40" />
                <z-skeleton class="h-9 w-full" />
                <z-skeleton class="h-4 w-32" />
                <z-skeleton class="h-9 w-full" />
                <z-skeleton class="h-16 w-full" />
              </div>
            </div>
          </z-card>

          <div class="flex items-center justify-center gap-3 pt-2 text-sm text-muted-foreground">
            <z-loader class="h-5 w-5" zSize="sm" />
            <span>Carregando...</span>
          </div>
        </div>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PayPage {
  private fb = inject(FormBuilder);
  private comandaApi = inject(ComandaApi);
  private pagamentoApi = inject(PagamentoApi);
  private uiStore = inject(GlobalUiStore);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  comanda = signal<Comanda | null>(null);
  saldo = signal<SaldoResponse | null>(null);
  isSubmitting = signal(false);

  paymentForm = this.fb.group({
    metodo: ['dinheiro', Validators.required],
    valor_bruto: [0, [Validators.required, Validators.min(0.01)]],
    taxa_percentual: [0, Validators.min(0)],
    observacoes: [''],
  });

  get metodo() {
    return this.paymentForm.get('metodo')!;
  }

  get valor_bruto() {
    return this.paymentForm.get('valor_bruto')!;
  }

  get taxa_percentual() {
    return this.paymentForm.get('taxa_percentual')!;
  }

  get valor_taxa() {
    const valor = this.valor_bruto.value || 0;
    const taxa = this.taxa_percentual.value || 0;
    return (valor * taxa) / 100;
  }

  get valor_liquido() {
    return (this.valor_bruto.value || 0) - this.valor_taxa;
  }

  constructor() {
    effect(() => {
      const id = this.route.snapshot.paramMap.get('id');
      if (id) {
        this.loadComanda(id);
      }
    });

    // Auto-fill valor_bruto com saldo
    effect(() => {
      const saldo = this.saldo();
      if (saldo) {
        this.valor_bruto.setValue(saldo.saldo);
      }
    });
  }

  private async loadComanda(id: string) {
    this.uiStore.startLoading();

    try {
      const [comanda, saldo] = await Promise.all([
        this.comandaApi.getComanda(id),
        this.comandaApi.getSaldo(id),
      ]);

      this.comanda.set(comanda);
      this.saldo.set(saldo);
    } catch (error: any) {
      const appError = mapErrorToAppError(error);
      this.uiStore.showError(appError);
    } finally {
      this.uiStore.stopLoading();
    }
  }

  async onSubmit() {
    if (this.paymentForm.invalid || !this.comanda()) return;

    this.isSubmitting.set(true);
    this.uiStore.startLoading();

    try {
      // Gerar idempotency key
      const idempotencyKey = crypto.randomUUID();

      const result = await this.pagamentoApi.registrarPagamento(
        'comanda',
        this.comanda()!.id,
        'bar', // TODO: Determinar dinamicamente baseado na unidade
        this.metodo.value as MetodoPagamento,
        this.valor_bruto.value || 0,
        this.valor_taxa,
        this.paymentForm.get('observacoes')?.value || undefined,
        idempotencyKey
      );

      if (result.sucesso) {
        this.uiStore.showSuccess('Pagamento registrado com sucesso!');
        this.router.navigate(['/comandas', this.comanda()?.id]);
      }
    } catch (error: any) {
      const appError = mapErrorToAppError(error);
      this.uiStore.showError(appError);
    } finally {
      this.isSubmitting.set(false);
      this.uiStore.stopLoading();
    }
  }

  goBack() {
    this.router.navigate(['/comandas', this.comanda()?.id]);
  }
}
