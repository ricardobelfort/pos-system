import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SessionStore } from '../../core/supabase/session.store';
import { GlobalUiStore } from '../../core/ui/global-ui.store';
import { mapErrorToAppError } from '../../core/http/error-mapper';

@Component({
  selector: 'app-logout',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 flex items-center justify-center">
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-8 max-w-sm w-full text-center">
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white mb-4">Desconectar</h1>

        <p class="text-gray-600 dark:text-gray-400 mb-6">Você tem certeza que deseja sair?</p>

        <div class="flex gap-3">
          <button
            (click)="goBack()"
            class="flex-1 px-4 py-3 border-2 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white font-semibold rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
            type="button"
          >
            Cancelar
          </button>
          <button
            (click)="logout()"
            class="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition"
            type="button"
          >
            Sair
          </button>
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LogoutPage {
  private sessionStore = inject(SessionStore);
  private uiStore = inject(GlobalUiStore);
  private router = inject(Router);

  async logout() {
    this.uiStore.startLoading();

    try {
      await this.sessionStore.signOut();
      this.uiStore.showSuccess('Desconectado com sucesso!');
      this.router.navigate(['/login']);
    } catch (error: any) {
      const appError = mapErrorToAppError(error);
      this.uiStore.showError(appError);
    } finally {
      this.uiStore.stopLoading();
    }
  }

  goBack() {
    this.router.navigate(['/settings/profile']);
  }
}
