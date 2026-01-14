import { Component, ChangeDetectionStrategy, signal, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SessionStore } from '../../core/supabase/session.store';
import { GlobalUiStore } from '../../core/ui/global-ui.store';
import { supabase } from '../../core/supabase/supabase.client';
import { Unidade } from '../data-access/models';
import { mapErrorToAppError } from '../../core/http/error-mapper';
import { LucideAngularModule, Building2, MapPin, ChevronRight, LogOut } from 'lucide-angular';
import { ZardButtonComponent } from '@/shared/components/button/button.component';
import { ZardCardComponent } from '@/shared/components/card/card.component';
import { ZardLoaderComponent } from '@/shared/components/loader/loader.component';

@Component({
  selector: 'app-select-unit',
  standalone: true,
  imports: [
    CommonModule,
    LucideAngularModule,
    ZardButtonComponent,
    ZardCardComponent,
    ZardLoaderComponent,
  ],
  template: `
    <div class="min-h-dvh bg-gray-50 dark:bg-gray-900 px-4 py-6">
      <div class="max-w-md mx-auto pt-[env(safe-area-inset-top)]">
        <div class="mb-6">
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Selecionar Unidade</h1>
          <p class="text-gray-600 dark:text-gray-400 mt-1">Escolha a unidade para continuar</p>
        </div>

        @if (isLoading()) {
        <z-card class="p-0">
          <div class="p-6 flex flex-col items-center justify-center gap-3">
            <z-loader class="h-6 w-6" zSize="sm" />
            <p class="text-sm text-muted-foreground">Carregando unidades...</p>
          </div>
        </z-card>
        } @else if (unidades().length === 0) {
        <z-card class="p-0">
          <div class="p-6 text-center">
            <p class="text-sm text-muted-foreground">Nenhuma unidade disponível</p>
            <button z-button type="button" class="mt-4" (click)="logout()">
              <i-lucide [img]="LogOut" class="w-4 h-4 mr-2"></i-lucide>
              Sair
            </button>
          </div>
        </z-card>
        } @else {
        <div class="space-y-3">
          @for (unidade of unidades(); track unidade.id) {
          <button
            (click)="selectUnit(unidade.id)"
            [disabled]="selectedUnitId() === unidade.id && isSelecting()"
            class="w-full text-left rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 shadow-xs hover:shadow-xs hover:border-blue-300 dark:hover:border-blue-600 transition disabled:opacity-60 disabled:cursor-not-allowed"
            type="button"
          >
            <div class="p-4 flex items-center gap-4">
              <div
                class="h-12 w-12 shrink-0 rounded-xl bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center border border-blue-100 dark:border-blue-900"
              >
                <i-lucide
                  [img]="Building2"
                  class="w-6 h-6 text-blue-600 dark:text-blue-400"
                ></i-lucide>
              </div>

              <div class="min-w-0 flex-1">
                <div class="font-semibold text-gray-900 dark:text-white truncate">
                  {{ unidade.nome }}
                </div>
                <div
                  class="mt-1 text-sm text-gray-600 dark:text-gray-400 flex items-center gap-1 min-w-0"
                >
                  <i-lucide [img]="MapPin" class="w-4 h-4 shrink-0"></i-lucide>
                  <span class="truncate">
                    {{ unidade.endereco || unidade.codigo || 'Endereço não informado' }}
                  </span>
                </div>
              </div>

              <div class="shrink-0">
                @if (selectedUnitId() === unidade.id && isSelecting()) {
                <z-loader class="h-5 w-5" zSize="sm" />
                } @else {
                <i-lucide [img]="ChevronRight" class="w-5 h-5 text-gray-400"></i-lucide>
                }
              </div>
            </div>
          </button>
          }
        </div>
        }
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
  private unidadesLoaded = signal(false);

  constructor() {
    effect(() => {
      const isAuth = this.sessionStore.isAuthenticated$();
      const inquilinoId = this.sessionStore.contexto$().inquilino_id;

      if (!isAuth) {
        this.unidades.set([]);
        this.isLoading.set(false);
        this.unidadesLoaded.set(false);
        return;
      }

      if (inquilinoId && !this.unidadesLoaded()) {
        this.unidadesLoaded.set(true);
        this.loadUnidades(inquilinoId);
      }
    });
  }

  private async loadUnidades(inquilinoId: string) {
    this.isLoading.set(true);
    this.uiStore.startLoading();

    try {
      const { data, error } = await supabase
        .from('unidades')
        .select('*')
        .eq('inquilino_id', inquilinoId)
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

  protected readonly Building2 = Building2;
  protected readonly MapPin = MapPin;
  protected readonly ChevronRight = ChevronRight;
  protected readonly LogOut = LogOut;
}
