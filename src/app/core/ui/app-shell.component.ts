import { Component, ChangeDetectionStrategy, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { GlobalUiStore } from '../ui/global-ui.store';
import { SessionStore } from '../supabase/session.store';
import { SidebarComponent } from './sidebar.component';
import { MobileTopbarComponent } from './mobile-topbar.component';
import { filter } from 'rxjs';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, SidebarComponent, MobileTopbarComponent],
  template: `
    <div class="flex min-h-dvh bg-white dark:bg-slate-950 overflow-x-hidden">
      <!-- Sidebar (hidden on login/forgot pages) -->
      @if (!isAuthPage$()) {
      <app-sidebar></app-sidebar>
      }

      <!-- Mobile topbar (only when sidebar is present) -->
      @if (!isAuthPage$() && !isComandasList) {
      <app-mobile-topbar></app-mobile-topbar>
      }

      <!-- Main content -->
      <div [class.sm:ml-64]="!isAuthPage$()" class="flex flex-col flex-1">
        <!-- Main content area -->
        @if (!isAuthPage$()) {
        <main
          class="flex-1 overflow-auto bg-gray-50 dark:bg-gray-900 sm:pt-0"
          [ngClass]="isComandasList ? 'pt-0' : 'pt-[calc(env(safe-area-inset-top)+4rem)]'"
        >
          <router-outlet></router-outlet>
        </main>
        } @else {
        <main class="flex-1 overflow-auto">
          <router-outlet></router-outlet>
        </main>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppShellComponent {
  private uiStore = inject(GlobalUiStore);
  private sessionStore = inject(SessionStore);
  protected readonly router = inject(Router);

  isAuthPage$ = signal(this.checkAuthPage());

  constructor() {
    // Track route changes
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
      this.isAuthPage$.set(this.checkAuthPage());
    });
  }

  private checkAuthPage(): boolean {
    return /^\/(login|forgot-password|select-unit)/.test(this.router.url);
  }

  protected get isComandasList(): boolean {
    return this.router.url.split('?')[0] === '/comandas';
  }
}
