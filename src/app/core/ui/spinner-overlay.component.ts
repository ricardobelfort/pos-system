import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GlobalUiStore } from './global-ui.store';

@Component({
  selector: 'app-spinner-overlay',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (isLoading$()) {
    <div
      class="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50"
      role="status"
      aria-busy="true"
      aria-label="Carregando"
    >
      <div class="bg-white dark:bg-gray-900 rounded-lg p-8 shadow-lg">
        <div class="flex flex-col items-center gap-4">
          <div
            class="w-12 h-12 border-4 border-gray-200 dark:border-gray-700 border-t-blue-500 rounded-full animate-spin"
            aria-hidden="true"
          ></div>
          <p class="text-gray-600 dark:text-gray-300 text-sm">Carregando...</p>
        </div>
      </div>
    </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpinnerOverlayComponent {
  protected uiStore = inject(GlobalUiStore);
  protected isLoading$ = this.uiStore.isLoading$;
}
