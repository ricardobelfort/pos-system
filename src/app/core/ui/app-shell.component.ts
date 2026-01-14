import { Component, ChangeDetectionStrategy, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { GlobalUiStore } from '../ui/global-ui.store';
import { SpinnerOverlayComponent } from './spinner-overlay.component';
import { ToastComponent } from './toast.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, SpinnerOverlayComponent, ToastComponent],
  template: `
    <div class="flex flex-col h-screen bg-white dark:bg-gray-950">
      <!-- Header -->
      <header
        class="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 sticky top-0 z-40"
      >
        <div class="px-4 py-4 flex items-center justify-between">
          <h1 class="text-xl font-bold text-gray-900 dark:text-white">POS System</h1>
          <button
            class="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
            (click)="goBack()"
            *ngIf="canGoBack"
            type="button"
            aria-label="Voltar"
          >
            ← Voltar
          </button>
        </div>
      </header>

      <!-- Main content -->
      <main class="flex-1 overflow-auto">
        <router-outlet></router-outlet>
      </main>
    </div>

    <!-- Global spinner -->
    <app-spinner-overlay></app-spinner-overlay>

    <!-- Toast container -->
    <app-toast></app-toast>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppShellComponent {
  private uiStore = inject(GlobalUiStore);
  canGoBack = false;

  constructor() {
    // Verificar history ao navegar
    effect(
      () => {
        this.canGoBack = window.history.length > 1;
      },
      { allowSignalWrites: true }
    );
  }

  goBack() {
    window.history.back();
  }
}
