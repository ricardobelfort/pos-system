import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { SessionStore } from '../supabase/session.store';
import { SidebarStore } from './sidebar.store';
import {
  LucideAngularModule,
  ClipboardList,
  Wallet,
  Sparkles,
  User,
  Building2,
  LogOut,
  X,
} from 'lucide-angular';

interface NavItem {
  label: string;
  icon: any;
  path: string;
  badge?: number;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, LucideAngularModule],
  template: `
    <aside
      class="fixed left-0 top-0 z-50 h-dvh w-[18rem] max-w-[85vw] bg-slate-900 text-white flex flex-col shadow-2xl dark:bg-slate-950 transform transition-transform duration-200 -translate-x-full sm:translate-x-0 sm:z-30 sm:w-64"
      [class.translate-x-0]="sidebar.isOpen()"
    >
      <!-- Logo -->
      <div
        class="flex items-center justify-between h-16 border-b border-slate-700 px-4 pt-[env(safe-area-inset-top)]"
      >
        <div class="flex items-center gap-3 min-w-0">
          <div
            class="w-10 h-10 bg-linear-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center font-bold text-lg"
          >
            POS
          </div>
          <div class="font-bold text-xl truncate">POS System</div>
        </div>

        <!-- Close button (mobile only) -->
        <button
          type="button"
          class="sm:hidden inline-flex items-center justify-center h-10 w-10 rounded-xl text-white/90 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
          (click)="sidebar.close()"
          aria-label="Fechar menu"
        >
          <i-lucide [img]="X" class="w-6 h-6"></i-lucide>
        </button>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 overflow-y-auto px-3 py-4 space-y-2">
        @for (item of navItems; track item.path) {
        <a
          [routerLink]="item.path"
          (click)="sidebar.close()"
          routerLinkActive="bg-blue-600 text-white"
          [routerLinkActiveOptions]="{ exact: false }"
          class="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-100 hover:bg-slate-800/70 transition-colors relative group"
        >
          <ng-container [ngSwitch]="item.label">
            <i-lucide *ngSwitchCase="'Comandas'" [img]="ClipboardList" class="w-5 h-5"></i-lucide>
            <i-lucide *ngSwitchCase="'Caixa'" [img]="Wallet" class="w-5 h-5"></i-lucide>
            <i-lucide *ngSwitchCase="'Lavajato'" [img]="Sparkles" class="w-5 h-5"></i-lucide>
            <i-lucide *ngSwitchCase="'Perfil'" [img]="User" class="w-5 h-5"></i-lucide>
            <i-lucide *ngSwitchCase="'Mudar Unidade'" [img]="Building2" class="w-5 h-5"></i-lucide>
          </ng-container>

          <span class="font-medium">{{ item.label }}</span>
          @if (item.badge && item.badge > 0) {
          <span
            class="absolute right-3 top-2 bg-red-500 text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center"
          >
            {{ item.badge }}
          </span>
          }
        </a>
        }
      </nav>

      <!-- Footer - Logout -->
      <div
        class="border-t border-slate-700 p-4 pb-[max(env(safe-area-inset-bottom),1rem)] space-y-2"
      >
        <div class="text-xs text-slate-400 px-4 truncate">
          {{ contexto$().papel || 'Usuário' }}
        </div>
        <a
          routerLink="/logout"
          (click)="sidebar.close()"
          class="flex items-center gap-3 px-4 py-2 rounded-lg text-slate-100 hover:bg-red-600 transition-colors w-full"
        >
          <i-lucide [img]="LogOut" class="w-5 h-5"></i-lucide>
          <span class="text-sm">Logout</span>
        </a>
      </div>
    </aside>

    <!-- Mobile Overlay -->
    @if (sidebar.isOpen()) {
    <div (click)="sidebar.close()" class="sm:hidden fixed inset-0 bg-black/50 z-40"></div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent {
  sessionStore = inject(SessionStore);
  protected readonly sidebar = inject(SidebarStore);
  contexto$ = this.sessionStore.contexto$;

  navItems: NavItem[] = [
    {
      label: 'Comandas',
      icon: ClipboardList,
      path: '/comandas',
    },
    {
      label: 'Caixa',
      icon: Wallet,
      path: '/caixa',
    },
    {
      label: 'Lavajato',
      icon: Sparkles,
      path: '/lavajato/ordens',
    },
    {
      label: 'Perfil',
      icon: User,
      path: '/settings/profile',
    },
    {
      label: 'Mudar Unidade',
      icon: Building2,
      path: '/settings/unit',
    },
  ];

  protected readonly ClipboardList = ClipboardList;
  protected readonly Wallet = Wallet;
  protected readonly Sparkles = Sparkles;
  protected readonly User = User;
  protected readonly Building2 = Building2;
  protected readonly LogOut = LogOut;
  protected readonly X = X;
}
