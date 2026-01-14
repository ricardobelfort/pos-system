import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/supabase/auth.service';
import { GlobalUiStore } from '../../core/ui/global-ui.store';
import { mapErrorToAppError, ERROR_MESSAGES } from '../../core/http/error-mapper';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div
      class="min-h-screen bg-linear-to-br from-blue-50 to-blue-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4"
    >
      <div class="w-full max-w-sm bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8">
        <div class="text-center mb-8">
          <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-2">POS System</h1>
          <p class="text-gray-600 dark:text-gray-400">Gerenciamento de Bar e Lavajato</p>
        </div>

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="space-y-4">
          <!-- Email -->
          <div class="space-y-2">
            <label for="email" class="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Email
            </label>
            <input
              id="email"
              type="email"
              formControlName="email"
              class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition"
              placeholder="seu@email.com"
              required
            />
            @if (email.invalid && email.touched) {
            <p class="text-sm text-red-600 dark:text-red-400">Email inválido</p>
            }
          </div>

          <!-- Password -->
          <div class="space-y-2">
            <label
              for="password"
              class="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Senha
            </label>
            <input
              id="password"
              type="password"
              formControlName="password"
              class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition"
              placeholder="••••••••"
              required
            />
            @if (password.invalid && password.touched) {
            <p class="text-sm text-red-600 dark:text-red-400">Senha obrigatória</p>
            }
          </div>

          <!-- Submit button -->
          <button
            type="submit"
            [disabled]="loginForm.invalid || isSubmitting()"
            class="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-2 px-4 rounded-lg transition"
          >
            @if (isSubmitting()) { Entrando... } @else { Entrar }
          </button>
        </form>

        <p class="text-center text-sm text-gray-600 dark:text-gray-400 mt-4">
          Demo: use dados de teste do Supabase
        </p>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private uiStore = inject(GlobalUiStore);
  private router = inject(Router);

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  isSubmitting = signal(false);

  get email() {
    return this.loginForm.get('email')!;
  }

  get password() {
    return this.loginForm.get('password')!;
  }

  async onSubmit() {
    if (this.loginForm.invalid) return;

    this.isSubmitting.set(true);
    this.uiStore.startLoading();

    try {
      await this.authService.signInWithPassword(this.email.value!, this.password.value!);

      this.uiStore.showSuccess('Login realizado com sucesso!');
      this.router.navigate(['/select-unit']);
    } catch (error: any) {
      const appError = mapErrorToAppError(error);
      this.uiStore.showError(appError);
      console.error('Erro ao fazer login:', error);
    } finally {
      this.isSubmitting.set(false);
      this.uiStore.stopLoading();
    }
  }
}
