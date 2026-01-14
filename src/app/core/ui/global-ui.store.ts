import { Injectable, signal, computed } from '@angular/core';
import { toast } from 'ngx-sonner';
import { AppError } from '../http/error-mapper';

@Injectable({ providedIn: 'root' })
export class GlobalUiStore {
  // Signals
  loadingCount$ = signal(0);
  lastError$ = signal<AppError | null>(null);

  // Computed
  isLoading$ = computed(() => this.loadingCount$() > 0);

  startLoading(message?: string) {
    this.loadingCount$.update((count) => count + 1);
  }

  stopLoading() {
    this.loadingCount$.update((count) => Math.max(0, count - 1));
  }

  showError(error: AppError, duration?: number) {
    this.lastError$.set(error);
    toast.error(error.mensagem, { duration: duration ?? 5000 });
  }

  showSuccess(message: string, duration?: number) {
    toast.success(message, { duration: duration ?? 3000 });
  }
}
