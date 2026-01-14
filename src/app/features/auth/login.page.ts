import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/supabase/auth.service';
import { GlobalUiStore } from '../../core/ui/global-ui.store';
import { mapErrorToAppError, ERROR_MESSAGES } from '../../core/http/error-mapper';
import { LucideAngularModule, Mail, Lock, LogIn, KeyRound } from 'lucide-angular';
import { ZardButtonComponent } from '@/shared/components/button/button.component';
import { ZardInputDirective } from '@/shared/components/input/input.directive';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    LucideAngularModule,
    ZardButtonComponent,
    ZardInputDirective,
  ],
  template: `
    <div
      class="min-h-screen bg-linear-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4"
    >
      <div
        class="w-full max-w-sm bg-white dark:bg-slate-800 rounded-xl shadow-2xl p-8 border border-slate-200 dark:border-slate-700"
      >
        <!-- Logo -->
        <div class="text-center mb-8">
          <div
            class="inline-flex items-center justify-center w-16 h-16 bg-linear-to-br from-blue-500 to-cyan-500 rounded-lg mb-4"
          >
            <span class="text-2xl font-bold text-white">POS</span>
          </div>
          <h1 class="text-3xl font-bold text-slate-900 dark:text-white mb-2">POS System</h1>
          <p class="text-slate-600 dark:text-slate-400 text-sm">Gerenciamento de Bar e Lavajato</p>
        </div>

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="space-y-4">
          <!-- Email -->
          <div class="space-y-2">
            <label
              for="email"
              class="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2"
            >
              <i-lucide [img]="Mail" class="w-4 h-4"></i-lucide>
              Email
            </label>
            <input
              id="email"
              type="email"
              formControlName="email"
              z-input
              class="w-full"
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
              class="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2"
            >
              <i-lucide [img]="Lock" class="w-4 h-4"></i-lucide>
              Senha
            </label>
            <input
              id="password"
              type="password"
              formControlName="password"
              z-input
              class="w-full"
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
            z-button
            [zFull]="true"
            [zLoading]="isSubmitting()"
            [zDisabled]="loginForm.invalid || isSubmitting()"
            class="justify-center gap-2"
          >
            <i-lucide [img]="LogIn" class="w-4 h-4"></i-lucide>
            Entrar
          </button>
        </form>

        <!-- Forgot Password Link -->
        <div class="mt-6 text-center">
          <a
            routerLink="/forgot-password"
            class="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition font-medium flex items-center justify-center gap-2"
          >
            <i-lucide [img]="KeyRound" class="w-4 h-4"></i-lucide>
            Esqueceu a senha?
          </a>
        </div>

        <!-- Demo info -->
        <div
          class="mt-6 p-4 bg-slate-100 dark:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-600"
        >
          <p class="text-xs text-slate-600 dark:text-slate-400 text-center font-mono">
            Demo: rbelfort2004@gmail.com / 123456
          </p>
        </div>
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

  protected readonly Mail = Mail;
  protected readonly Lock = Lock;
  protected readonly LogIn = LogIn;
  protected readonly KeyRound = KeyRound;
}
