import { Component, ChangeDetectionStrategy, signal, inject, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProdutoApi } from '../data-access/produto.api';
import { ComandaApi } from '../data-access/comanda.api';
import { GlobalUiStore } from '../../core/ui/global-ui.store';
import { mapErrorToAppError } from '../../core/http/error-mapper';
import { Produto } from '../data-access/models';

@Component({
  selector: 'app-add-item',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-4 mb-4">
      <h3 class="text-lg font-bold text-gray-900 dark:text-white mb-4">+ Adicionar Item</h3>

      <form [formGroup]="itemForm" (ngSubmit)="onSubmit()" class="space-y-4">
        <!-- Busca de Produto (Typeahead) -->
        <div class="space-y-2">
          <label for="produto" class="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Produto
          </label>
          <input
            id="produto"
            type="text"
            formControlName="produtoSearch"
            (input)="onProdutoSearch($event)"
            class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white transition"
            placeholder="Digite pelo menos 3 letras..."
            autocomplete="off"
          />

          @if (showDropdown() && produtoSearch().length >= 3) {
          <div
            class="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded shadow-lg z-10 max-h-48 overflow-y-auto"
          >
            @if (produtoOptions().length === 0) {
            <div class="p-3 text-center text-gray-600 dark:text-gray-400 text-sm">
              Nenhum produto encontrado
            </div>
            } @else { @for (produto of produtoOptions(); track produto.id) {
            <button
              type="button"
              (click)="selectProduto(produto)"
              class="w-full text-left px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 border-b border-gray-200 dark:border-gray-600 last:border-0 transition"
            >
              <p class="font-medium text-gray-900 dark:text-white">
                {{ produto.nome }}
              </p>
              <p class="text-xs text-gray-600 dark:text-gray-400">
                {{ produto.categoria }}
                @if (produto.sku) {
                <span class="ml-2">({{ produto.sku }})</span>
                }
              </p>
              <p class="text-xs text-blue-600 dark:text-blue-400 font-semibold">
                R$ {{ produto.preco_venda | number : '1.2-2' }} | Estoque:
                {{ produto.estoque | number : '1.0-0' }}
              </p>
            </button>
            } }
          </div>
          }
        </div>

        @if (selectedProduto()) {
        <!-- Produto selecionado -->
        <div
          class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded p-3"
        >
          <p class="text-sm font-semibold text-gray-900 dark:text-white">
            {{ selectedProduto()?.nome }}
          </p>
          <p class="text-xs text-gray-600 dark:text-gray-400">
            Preço: R$ {{ selectedProduto()?.preco_venda | number : '1.2-2' }} | Estoque:
            {{ selectedProduto()?.estoque | number : '1.0-0' }}
          </p>
          <button
            type="button"
            (click)="clearProduto()"
            class="mt-2 text-xs text-red-600 dark:text-red-400 hover:underline"
          >
            Limpar
          </button>
        </div>

        <!-- Quantidade -->
        <div class="space-y-2">
          <label
            for="quantidade"
            class="block text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Quantidade
          </label>
          <input
            id="quantidade"
            type="number"
            formControlName="quantidade"
            class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white transition"
            placeholder="1"
            min="1"
            step="1"
          />
          @if (quantidade.invalid && quantidade.touched) {
          <p class="text-sm text-red-600 dark:text-red-400">Quantidade inválida</p>
          }
        </div>

        <!-- Preço unitário (opcional) -->
        <div class="space-y-2">
          <label for="preco" class="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Preço Unitário (opcional - padrão: R$
            {{ selectedProduto()?.preco_venda | number : '1.2-2' }})
          </label>
          <input
            id="preco"
            type="number"
            formControlName="preco_unitario"
            class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white transition"
            placeholder="0.00"
            min="0"
            step="0.01"
          />
        </div>

        <!-- Resumo -->
        @if (quantidade.value && preco_unitario.value) {
        <div class="bg-gray-100 dark:bg-gray-700 rounded p-3">
          <p class="text-sm text-gray-600 dark:text-gray-400">
            {{ quantidade.value }} × R$ {{ preco_unitario.value | number : '1.2-2' }} =
            <span class="font-bold text-gray-900 dark:text-white">
              R$ {{ quantidade.value * preco_unitario.value | number : '1.2-2' }}
            </span>
          </p>
        </div>
        }

        <!-- Botão submit -->
        <button
          type="submit"
          [disabled]="itemForm.invalid || isSubmitting()"
          class="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold rounded-lg transition"
        >
          @if (isSubmitting()) { Adicionando... } @else { ✓ Adicionar Item }
        </button>
        }
      </form>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddItemComponent {
  private fb = inject(FormBuilder);
  private produtoApi = inject(ProdutoApi);
  private comandaApi = inject(ComandaApi);
  private uiStore = inject(GlobalUiStore);

  comanda_id = input.required<string>();
  itemAdded = output<void>();

  produtoSearch = signal('');
  showDropdown = signal(false);
  produtoOptions = signal<Produto[]>([]);
  selectedProduto = signal<Produto | null>(null);
  isSubmitting = signal(false);

  itemForm = this.fb.group({
    produtoSearch: [''],
    quantidade: [1, [Validators.required, Validators.min(1)]],
    preco_unitario: [0, [Validators.required, Validators.min(0)]],
  });

  get quantidade() {
    return this.itemForm.get('quantidade')!;
  }

  get preco_unitario() {
    return this.itemForm.get('preco_unitario')!;
  }

  async onProdutoSearch(event: Event) {
    const target = event.target as HTMLInputElement;
    const termo = target.value.trim();

    this.produtoSearch.set(termo);

    if (termo.length < 3) {
      this.produtoOptions.set([]);
      this.showDropdown.set(false);
      return;
    }

    this.showDropdown.set(true);

    try {
      const produtos = await this.produtoApi.searchProdutos(termo);
      this.produtoOptions.set(produtos);
    } catch (error) {
      console.error('Erro ao buscar produtos:', error);
      this.produtoOptions.set([]);
    }
  }

  selectProduto(produto: Produto) {
    this.selectedProduto.set(produto);
    this.showDropdown.set(false);
    this.produtoSearch.set(produto.nome);
    this.preco_unitario.setValue(produto.preco_venda);
  }

  clearProduto() {
    this.selectedProduto.set(null);
    this.produtoSearch.set('');
    this.produtoOptions.set([]);
    this.quantidade.reset(1);
    this.preco_unitario.reset(0);
  }

  async onSubmit() {
    if (this.itemForm.invalid || !this.selectedProduto()) return;

    this.isSubmitting.set(true);
    this.uiStore.startLoading();

    try {
      const result = await this.comandaApi.adicionarItem(
        this.comanda_id(),
        this.selectedProduto()!.id,
        this.quantidade.value!,
        this.preco_unitario.value!
      );

      if (result.sucesso) {
        this.uiStore.showSuccess('Item adicionado!');
        this.itemAdded.emit();
        this.clearProduto();
      }
    } catch (error: any) {
      const appError = mapErrorToAppError(error);
      this.uiStore.showError(appError);
    } finally {
      this.isSubmitting.set(false);
      this.uiStore.stopLoading();
    }
  }
}
