import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { contextGuard } from './core/guards/context.guard';
import { AppShellComponent } from './core/ui/app-shell.component';
import { LoginPage } from './features/auth/login.page';
import { ForgotPasswordPage } from './features/auth/forgot-password.page';
import { SelectUnitPage } from './features/unit/select-unit.page';
import { ComandaListPage } from './features/comandas/comanda-list.page';
import { ComandaDetailPage } from './features/comandas/comanda-detail.page';
import { PayPage } from './features/comandas/pay.page';
import { CaixaPage } from './features/caixa/caixa.page';
import { OrdensPage } from './features/lavajato/ordens.page';
import { ServicosPage } from './features/lavajato/servicos.page';
import { ProfilePage } from './features/settings/profile.page';
import { UnitSettingsPage } from './features/settings/unit.page';
import { LogoutPage } from './features/settings/logout.page';

export const routes: Routes = [
  // Auth pages (sem app-shell)
  { path: 'login', component: LoginPage },
  { path: 'forgot-password', component: ForgotPasswordPage },

  // App pages (com app-shell)
  {
    path: '',
    component: AppShellComponent,
    children: [
      { path: 'select-unit', component: SelectUnitPage, canActivate: [authGuard] },

      // Comandas (com context guard)
      {
        path: 'comandas',
        canActivate: [authGuard, contextGuard],
        children: [
          { path: '', component: ComandaListPage },
          { path: ':id', component: ComandaDetailPage },
          { path: ':id/pay', component: PayPage },
        ],
      },

      // Caixa (com context guard)
      {
        path: 'caixa',
        component: CaixaPage,
        canActivate: [authGuard, contextGuard],
      },

      // Lavajato (com context guard)
      {
        path: 'lavajato',
        canActivate: [authGuard, contextGuard],
        children: [
          { path: 'ordens', component: OrdensPage },
          { path: 'servicos', component: ServicosPage },
        ],
      },

      // Settings
      {
        path: 'settings',
        canActivate: [authGuard],
        children: [
          { path: 'profile', component: ProfilePage },
          { path: 'unit', component: UnitSettingsPage },
          { path: 'logout', component: LogoutPage },
        ],
      },

      // Default redirect
      { path: '', redirectTo: 'comandas', pathMatch: 'full' },
    ],
  },

  // Wildcard
  { path: '**', redirectTo: 'login' },
];
