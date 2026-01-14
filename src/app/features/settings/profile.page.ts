import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SessionStore } from '../../core/supabase/session.store';
import { GlobalUiStore } from '../../core/ui/global-ui.store';
import { mapErrorToAppError } from '../../core/http/error-mapper';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div class="max-w-2xl mx-auto">
        <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-6">Meu Perfil</h1>

        @if (user$()) {
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-6 space-y-4">
          <div>
            <p class="text-sm text-gray-600 dark:text-gray-400">Email</p>
            <p class="font-semibold text-gray-900 dark:text-white">
              {{ user$()?.email }}
            </p>
          </div>

          <div>
            <p class="text-sm text-gray-600 dark:text-gray-400">Papel</p>
            <p class="font-semibold text-gray-900 dark:text-white">
              {{ contexto$().papel }}
            </p>
          </div>

          <div class="pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              (click)="goToUnit()"
              class="w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition"
              type="button"
            >
              Mudar Unidade
            </button>
          </div>
        </div>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfilePage {
  private sessionStore = inject(SessionStore);
  private router = inject(Router);

  user$ = this.sessionStore.user$;
  contexto$ = this.sessionStore.contexto$;

  goToUnit() {
    this.router.navigate(['/settings/unit']);
  }
}
