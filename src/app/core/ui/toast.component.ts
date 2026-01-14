import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GlobalUiStore, Toast } from './global-ui.store';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      class="fixed bottom-4 right-4 z-40 flex flex-col gap-2 pointer-events-none"
      role="region"
      aria-label="Notificações"
      aria-live="polite"
    >
      @for (toast of toasts$(); track toast.id) {
      <div
        class="pointer-events-auto animate-in slide-in-from-right"
        [ngClass]="getToastClasses(toast.type)"
        role="alert"
      >
        <div class="flex items-center justify-between gap-3">
          <span class="text-sm">{{ toast.message }}</span>
          <button
            type="button"
            (click)="dismissToast(toast.id)"
            class="text-xl leading-none hover:opacity-70"
            aria-label="Fechar notificação"
          >
            ×
          </button>
        </div>
      </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastComponent {
  protected uiStore = inject(GlobalUiStore);
  protected toasts$ = this.uiStore.toasts$;

  dismissToast(id: string) {
    this.uiStore.dismissToast(id);
  }

  trackByToastId(index: number, toast: Toast) {
    return toast.id;
  }

  getToastClasses(type: string): string {
    const base = 'px-4 py-3 rounded-lg shadow-md border text-white max-w-sm break-words';

    switch (type) {
      case 'success':
        return `${base} bg-green-500 border-green-600`;
      case 'error':
        return `${base} bg-red-500 border-red-600`;
      case 'warning':
        return `${base} bg-yellow-500 border-yellow-600`;
      case 'info':
      default:
        return `${base} bg-blue-500 border-blue-600`;
    }
  }
}
