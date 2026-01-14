import { Injectable, signal, computed } from '@angular/core';
import { AppError } from '../http/error-mapper';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  duration?: number;
}

@Injectable({ providedIn: 'root' })
export class GlobalUiStore {
  // Signals
  loadingCount$ = signal(0);
  toasts$ = signal<Toast[]>([]);
  lastError$ = signal<AppError | null>(null);

  // Computed
  isLoading$ = computed(() => this.loadingCount$() > 0);

  startLoading() {
    this.loadingCount$.update((count) => count + 1);
  }

  stopLoading() {
    this.loadingCount$.update((count) => Math.max(0, count - 1));
  }

  showToast(toast: Omit<Toast, 'id'>) {
    const id = crypto.randomUUID();
    const newToast: Toast = {
      ...toast,
      id,
      duration: toast.duration || 3000,
    };

    this.toasts$.update((toasts) => [...toasts, newToast]);

    if (newToast.duration && newToast.duration > 0) {
      setTimeout(() => this.dismissToast(id), newToast.duration);
    }

    return id;
  }

  dismissToast(id: string) {
    this.toasts$.update((toasts) => toasts.filter((t) => t.id !== id));
  }

  showError(error: AppError, duration?: number) {
    this.lastError$.set(error);
    this.showToast({
      type: 'error',
      message: error.mensagem,
      duration,
    });
  }

  showSuccess(message: string, duration?: number) {
    this.showToast({
      type: 'success',
      message,
      duration,
    });
  }
}
