import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/supabase/auth.service';
import { GlobalUiStore } from '../../core/ui/global-ui.store';
import { mapErrorToAppError } from '../../core/http/error-mapper';
import {
  LucideAngularModule,
  Mail,
  Send,
  ArrowLeft,
  Key,
  CheckCircle,
  AlertCircle,
} from 'lucide-angular';
import { ZardButtonComponent } from '@/shared/components/button/button.component';
import { ZardInputDirective } from '@/shared/components/input/input.directive';

@Component({
  selector: 'app-forgot-password',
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
        <!-- Header -->
        <div class="text-center mb-8">
          <div
            class="inline-flex items-center justify-center w-16 h-16 bg-linear-to-br from-blue-500 to-cyan-500 rounded-lg mb-4"
          >
            <i-lucide [img]="Key" class="w-8 h-8 text-white"></i-lucide>
          </div>
          <h1 class="text-2xl font-bold text-slate-900 dark:text-white mb-2">Recuperar Senha</h1>
          <p class="text-slate-600 dark:text-slate-400 text-sm">
            Digite seu email para receber um link de recuperação
          </p>
        </div>

        <!-- Status Message -->
        @if (resetSent()) {
        <div
          class="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg"
        >
          <p class="text-sm text-green-800 dark:text-green-400 flex items-center gap-2">
            <i-lucide [img]="CheckCircle" class="w-4 h-4"></i-lucide>
            Email enviado! Verifique seu inbox para o link de recuperação.
          </p>
          <p class="text-xs text-green-700 dark:text-green-500 mt-2">
            Não recebeu? Verifique a pasta de spam.
          </p>
        </div>
        } @if (error()) {
        <div
          class="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg"
        >
          <p class="text-sm text-red-800 dark:text-red-400 flex items-center gap-2">
            <i-lucide [img]="AlertCircle" class="w-4 h-4"></i-lucide>
            {{ error() }}
          </p>
        </div>
        }

        <!-- Form -->
        @if (!resetSent()) {
        <form [formGroup]="resetForm" (ngSubmit)="onSubmit()" class="space-y-4">
          <!-- Email -->
          <div class="space-y-2">
            <label
              for="email"
              class="block text-sm font-medium text-slate-700 dark:text-slate-300 items-center gap-2"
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

          <!-- Submit button -->
          <button
            type="submit"
            z-button
            [zFull]="true"
            [zLoading]="isSubmitting()"
            [zDisabled]="resetForm.invalid || isSubmitting()"
            class="justify-center gap-2"
          >
            <i-lucide [img]="Send" class="w-4 h-4"></i-lucide>
            @if (isSubmitting()) {
            <span>Enviando...</span>
            } @else {
            <span>Enviar Link</span>
            }
          </button>
        </form>
        }

        <!-- Back to Login -->
        <div class="mt-6 text-center">
          <a
            routerLink="/login"
            class="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition font-medium flex items-center justify-center gap-2"
          >
            <i-lucide [img]="ArrowLeft" class="w-4 h-4"></i-lucide>
            Voltar para Login
          </a>
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForgotPasswordPage {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private uiStore = inject(GlobalUiStore);
  private router = inject(Router);

  resetForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  isSubmitting = signal(false);
  resetSent = signal(false);
  error = signal<string | null>(null);

  get email() {
    return this.resetForm.get('email')!;
  }

  async onSubmit() {
    if (this.resetForm.invalid) return;

    this.isSubmitting.set(true);
    this.error.set(null);
    this.uiStore.startLoading();

    try {
      // Note: Este é um método conceitual. Supabase pode não ter um endpoint direto de password reset
      // Em produção, implementar via RPC ou API externa
      const response = await (this.authService as any).resetPassword(this.email.value!);

      this.resetSent.set(true);
      this.uiStore.showSuccess('Email de recuperação enviado!');

      // Redirect após 3 segundos
      setTimeout(() => {
        this.router.navigate(['/login']);
      }, 3000);
    } catch (err: any) {
      const appError = mapErrorToAppError(err);
      this.error.set(appError.mensagem || 'Erro ao enviar email de recuperação');
      this.uiStore.showError(appError);
      console.error('Erro ao recuperar senha:', err);
    } finally {
      this.isSubmitting.set(false);
      this.uiStore.stopLoading();
    }
  }

  protected readonly Mail = Mail;
  protected readonly Send = Send;
  protected readonly ArrowLeft = ArrowLeft;
  protected readonly Key = Key;
  protected readonly CheckCircle = CheckCircle;
  protected readonly AlertCircle = AlertCircle;
}
