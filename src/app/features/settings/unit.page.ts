import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SessionStore } from '../../core/supabase/session.store';
import { GlobalUiStore } from '../../core/ui/global-ui.store';
import { mapErrorToAppError } from '../../core/http/error-mapper';

@Component({
  selector: 'app-unit-settings',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div class="max-w-2xl mx-auto">
        <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-6">Mudar Unidade</h1>

        <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          @if (contexto$()) {
          <p class="text-gray-600 dark:text-gray-400 mb-4">
            Unidade atual: <span class="font-semibold">{{ contexto$().unidade_atual_id }}</span>
          </p>
          }

          <button
            (click)="selectNewUnit()"
            class="w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition"
            type="button"
          >
            Selecionar Nova Unidade
          </button>
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UnitSettingsPage {
  private sessionStore = inject(SessionStore);
  private router = inject(Router);

  contexto$ = this.sessionStore.contexto$;

  selectNewUnit() {
    this.router.navigate(['/select-unit']);
  }
}
