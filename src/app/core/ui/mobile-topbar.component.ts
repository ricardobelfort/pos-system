import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { LucideAngularModule, Menu } from 'lucide-angular';
import { SidebarStore } from './sidebar.store';

@Component({
  selector: 'app-mobile-topbar',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <header
      class="sm:hidden fixed top-0 inset-x-0 z-30 border-b border-border bg-background/95 backdrop-blur"
    >
      <div class="pt-[env(safe-area-inset-top)]">
        <div class="h-16 px-4 flex items-center">
          <button
            type="button"
            class="inline-flex items-center justify-center h-11 w-11 rounded-2xl bg-slate-900/95 text-white shadow ring-1 ring-white/10"
            (click)="sidebar.toggle()"
            aria-label="Abrir menu"
          >
            <i-lucide [img]="Menu" class="w-6 h-6"></i-lucide>
          </button>

          <div class="flex-1 px-3 min-w-0">
            <div class="text-center">
              <div class="text-base font-semibold text-foreground truncate">{{ title() }}</div>
            </div>
          </div>

          <!-- Right spacer to keep title centered -->
          <div class="h-11 w-11"></div>
        </div>
      </div>
    </header>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MobileTopbarComponent {
  protected readonly sidebar = inject(SidebarStore);
  private readonly router = inject(Router);

  protected readonly title = computed(() => {
    const url = this.router.url || '';

    if (url.startsWith('/comandas')) return 'Comandas';
    if (url.startsWith('/caixa')) return 'Caixa';
    if (url.startsWith('/lavajato')) return 'Lavajato';
    if (url.startsWith('/settings/profile')) return 'Perfil';
    if (url.startsWith('/settings/unit')) return 'Mudar Unidade';

    return 'POS System';
  });

  protected readonly Menu = Menu;
}
