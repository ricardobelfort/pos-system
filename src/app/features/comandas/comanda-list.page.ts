import {
  Component,
  ChangeDetectionStrategy,
  signal,
  inject,
  effect,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ComandaApi } from '../data-access/comanda.api';
import { GlobalUiStore } from '../../core/ui/global-ui.store';
import { mapErrorToAppError } from '../../core/http/error-mapper';
import { Comanda, SaldoResponse } from '../data-access/models';
import { SessionStore } from '../../core/supabase/session.store';
import { SidebarStore } from '../../core/ui/sidebar.store';
import { LucideAngularModule, Menu, Search, X } from 'lucide-angular';
import {
  ZardSegmentedComponent,
  type SegmentedOption,
} from '@/shared/components/segmented/segmented.component';
import { ZardButtonComponent } from '@/shared/components/button/button.component';
import { ZardCardComponent } from '@/shared/components/card/card.component';
import { ZardSkeletonComponent } from '@/shared/components/skeleton/skeleton.component';
import { ZardLoaderComponent } from '@/shared/components/loader/loader.component';
import { ZardBadgeComponent } from '@/shared/components/badge/badge.component';
import { ZardInputDirective } from '@/shared/components/input/input.directive';

@Component({
  selector: 'app-comanda-list',
  standalone: true,
  imports: [
    CommonModule,
    LucideAngularModule,
    ZardSegmentedComponent,
    ZardButtonComponent,
    ZardCardComponent,
    ZardSkeletonComponent,
    ZardLoaderComponent,
    ZardBadgeComponent,
    ZardInputDirective,
  ],
  template: `
    <div class="min-h-screen bg-gray-50 dark:bg-gray-900 px-4 pb-28 sm:p-4 sm:pb-6">
      <!-- Fixed (mobile) header: hamburger + title + search + segmented -->
      <div
        class="sm:hidden fixed top-0 inset-x-0 z-30 bg-white dark:bg-gray-900/95 backdrop-blur border-b border-gray-200/60 dark:border-gray-800/60 pt-[env(safe-area-inset-top)]"
      >
        <div class="px-4">
          <div class="pt-2 pb-3">
            <!-- Mobile header row -->
            <div class="h-14 flex items-center">
              <button
                type="button"
                class="inline-flex items-center justify-center h-11 w-11 rounded-2xl bg-slate-900/95 text-white shadow ring-1 ring-white/10"
                (click)="sidebar.toggle()"
                aria-label="Abrir menu"
              >
                <i-lucide [img]="Menu" class="w-6 h-6"></i-lucide>
              </button>

              <div class="flex-1 px-3 min-w-0">
                <div class="text-center">
                  <div class="text-base font-semibold text-foreground truncate">Comandas</div>
                </div>
              </div>

              <div class="h-11 w-11"></div>
            </div>

            <!-- Search -->
            <div class="relative mt-2">
              <i-lucide
                [img]="Search"
                class="w-4 h-4 text-muted-foreground absolute left-1 top-1/2 -translate-y-1/2 pointer-events-none"
              ></i-lucide>
              <input
                z-input
                class="w-full pl-8"
                type="search"
                placeholder="Buscar comanda..."
                [value]="searchQuery()"
                (input)="searchQuery.set(($any($event.target).value ?? '').toString())"
                aria-label="Buscar comanda"
              />

              @if (searchQuery().trim().length > 0) {
              <button
                type="button"
                class="absolute right-2 top-1/2 -translate-y-1/2 h-9 w-9 inline-flex items-center justify-center rounded-md text-muted-foreground hover:bg-muted"
                (click)="clearSearch()"
                aria-label="Limpar busca"
              >
                <i-lucide [img]="X" class="w-4 h-4"></i-lucide>
              </button>
              }
            </div>

            <!-- Filtros -->
            <div class="mt-3">
              <z-segmented
                [zOptions]="statusOptions"
                [zDefaultValue]="filterStatus()"
                [zAriaLabel]="'Filtrar comandas'"
                (zChange)="onFilterChange($event)"
              />
            </div>
          </div>
        </div>
      </div>

      <div class="max-w-2xl mx-auto">
        <!-- Spacer for fixed mobile header -->
        <div class="sm:hidden" style="height: calc(env(safe-area-inset-top) + 11.5rem);"></div>
        <!-- Desktop header -->
        <div class="hidden sm:flex mb-6 items-start justify-between gap-4">
          <div>
            <h1 class="text-3xl font-bold text-gray-900 dark:text-white">Comandas</h1>
            <p class="text-gray-600 dark:text-gray-400 text-sm mt-1">Gerenciar e fechar comandas</p>
          </div>

          <button z-button type="button" class="hidden sm:inline-flex" (click)="criarNovaComanda()">
            Nova comanda
          </button>
        </div>

        <!-- Desktop search + filters -->
        <div class="hidden sm:block mb-6">
          <div class="relative">
            <i-lucide
              [img]="Search"
              class="w-4 h-4 text-muted-foreground absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            ></i-lucide>
            <input
              z-input
              class="w-full pl-12 pr-11"
              type="search"
              placeholder="Buscar comanda..."
              [value]="searchQuery()"
              (input)="searchQuery.set(($any($event.target).value ?? '').toString())"
              aria-label="Buscar comanda"
            />

            @if (searchQuery().trim().length > 0) {
            <button
              type="button"
              class="absolute right-2 top-1/2 -translate-y-1/2 h-9 w-9 inline-flex items-center justify-center rounded-md text-muted-foreground hover:bg-muted"
              (click)="clearSearch()"
              aria-label="Limpar busca"
            >
              <i-lucide [img]="X" class="w-4 h-4"></i-lucide>
            </button>
            }
          </div>

          <div class="mt-3">
            <z-segmented
              [zOptions]="statusOptions"
              [zDefaultValue]="filterStatus()"
              [zAriaLabel]="'Filtrar comandas'"
              (zChange)="onFilterChange($event)"
            />
          </div>
        </div>

        <!-- Loading -->
        @if (isLoading()) {
        <div class="space-y-3 mb-6">
          @for (_ of skeletonItems; track $index) {
          <z-card class="p-0">
            <div class="p-4">
              <div class="flex items-start justify-between gap-4 mb-3">
                <div class="space-y-2">
                  <z-skeleton class="h-5 w-32" />
                  <z-skeleton class="h-3 w-40" />
                </div>
                <div class="flex gap-2">
                  <z-skeleton class="h-6 w-20 rounded" />
                  <z-skeleton class="h-6 w-28 rounded" />
                </div>
              </div>

              <div class="flex items-end justify-between gap-6">
                <div class="space-y-2">
                  <z-skeleton class="h-3 w-28" />
                  <z-skeleton class="h-3 w-24" />
                </div>
                <div class="space-y-2 text-right">
                  <z-skeleton class="h-6 w-24 ml-auto" />
                  <z-skeleton class="h-3 w-28 ml-auto" />
                </div>
              </div>
            </div>
          </z-card>
          }

          <div class="flex items-center justify-center gap-3 pt-2 text-sm text-muted-foreground">
            <z-loader class="h-5 w-5" zSize="sm" />
            <span>Carregando...</span>
          </div>
        </div>
        } @else if (comandas().length === 0) {
        <div
          class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-8 text-center"
        >
          <p class="text-blue-800 dark:text-blue-200 mb-4">Nenhuma comanda encontrada</p>
          <button (click)="criarNovaComanda()" z-button type="button">Nova comanda</button>
        </div>
        } @else if (filteredComandas().length === 0) {
        <div
          class="bg-slate-50 dark:bg-slate-900/20 border border-slate-200 dark:border-slate-700 rounded-lg p-8 text-center"
        >
          <p class="text-slate-700 dark:text-slate-200 mb-2">Nenhuma comanda corresponde à busca</p>
          <p class="text-slate-500 dark:text-slate-400 text-sm mb-4">
            Tente buscar por código ou observação
          </p>
          <button (click)="clearSearch()" z-button type="button">Limpar busca</button>
        </div>
        } @else {
        <div class="space-y-3 mb-6">
          @for (comanda of filteredComandas(); track comanda.id) {
          <z-card
            class="p-0 cursor-pointer transition hover:ring-2 hover:ring-blue-500/30"
            (click)="abrirComanda(comanda.id)"
            role="button"
            tabindex="0"
            [attr.aria-label]="'Comanda ' + comanda.codigo + ', status ' + comanda.status"
          >
            <div class="py-4">
              <div class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 mb-2">
                <h3 class="font-bold text-gray-900 dark:text-white text-lg truncate min-w-0">
                  {{ comanda.codigo }}
                </h3>
                <div class="flex flex-wrap gap-2 shrink-0 justify-end">
                  <z-badge
                    zShape="pill"
                    zType="secondary"
                    [class]="statusBadgeClass(comanda.status)"
                  >
                    {{ comanda.status | titlecase }}
                  </z-badge>
                  @if ((getSaldo(comanda.id)?.saldo ?? 0) > 0) {
                  <z-badge
                    zShape="pill"
                    zType="secondary"
                    class="bg-amber-100 text-amber-900 dark:bg-amber-900/30 dark:text-amber-200"
                  >
                    Pagto pendente
                  </z-badge>
                  }
                </div>
              </div>

              <div
                class="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3 text-sm text-gray-600 dark:text-gray-400"
              >
                <div class="min-w-0">
                  @if (comanda.observacoes) {
                  <p class="text-xs text-gray-500 dark:text-gray-500 mb-1 truncate">
                    {{ comanda.observacoes }}
                  </p>
                  }
                  <p class="text-xs">
                    Aberto em
                    {{ comanda.aberto_em | date : 'HH:mm' }}
                  </p>
                </div>
                <div class="text-right shrink-0 whitespace-nowrap">
                  <p
                    class="font-semibold text-gray-900 dark:text-white text-base sm:text-lg leading-6 tabular-nums"
                  >
                    R$ {{ comanda.total | number : '1.2-2' }}
                  </p>
                  @if (getSaldo(comanda.id)) {
                  <p
                    class="text-xs whitespace-nowrap tabular-nums"
                    [class.text-green-600]="getSaldo(comanda.id)?.saldo === 0"
                    [class.text-red-600]="(getSaldo(comanda.id)?.saldo || 0) > 0"
                  >
                    Saldo: R$ {{ getSaldo(comanda.id)?.saldo | number : '1.2-2' }}
                  </p>
                  }
                </div>
              </div>
            </div>
          </z-card>
          }
        </div>

        <!-- Mobile bottom action -->
        <div
          class="sm:hidden fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 backdrop-blur px-4 pt-3 pb-[max(env(safe-area-inset-bottom),1rem)]"
        >
          <button z-button [zFull]="true" type="button" (click)="criarNovaComanda()">
            Nova comanda
          </button>
        </div>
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
  protected readonly sidebar = inject(SidebarStore);

  comandas = signal<Comanda[]>([]);
  isLoading = signal(true);
  filterStatus = signal<'all' | 'aberta' | 'fechada'>('all');
  saldosCache = signal<Map<string, SaldoResponse>>(new Map());
  searchQuery = signal('');

  protected readonly filteredComandas = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const items = this.comandas();
    if (!query) return items;

    return items.filter((c) => {
      const codigo = (c.codigo ?? '').toLowerCase();
      const obs = (c.observacoes ?? '').toLowerCase();
      return codigo.includes(query) || obs.includes(query);
    });
  });

  protected readonly statusOptions: SegmentedOption[] = [
    { value: 'all', label: 'Todas' },
    { value: 'aberta', label: 'Abertas' },
    { value: 'fechada', label: 'Fechadas' },
  ];

  protected readonly skeletonItems = Array.from({ length: 6 });

  protected statusBadgeClass(status: string): string {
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
      const comandas = await this.comandaApi.listarComandas(status === 'all' ? undefined : status);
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

  onFilterChange(value: string) {
    if (value !== 'all' && value !== 'aberta' && value !== 'fechada') {
      return;
    }

    this.filterStatus.set(value);
    this.loadComandas();
  }

  clearSearch() {
    this.searchQuery.set('');
  }

  protected readonly Search = Search;
  protected readonly Menu = Menu;
  protected readonly X = X;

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
