import { Injectable, inject } from '@angular/core';
import {
  Router,
  CanActivateFn,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
} from '@angular/router';
import { SessionStore } from '../supabase/session.store';

@Injectable({ providedIn: 'root' })
export class ContextGuard {
  private sessionStore = inject(SessionStore);
  private router = inject(Router);

  canActivate: CanActivateFn = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
    const contexto = this.sessionStore.contexto$();

    if (contexto.inquilino_id && contexto.unidade_atual_id) {
      return true;
    }

    this.router.navigate(['/select-unit'], {
      queryParams: { returnUrl: state.url },
    });
    return false;
  };
}

export const contextGuard: CanActivateFn = (route, state) => {
  const sessionStore = inject(SessionStore);
  const router = inject(Router);

  const contexto = sessionStore.contexto$();

  if (contexto.inquilino_id && contexto.unidade_atual_id) {
    return true;
  }

  router.navigate(['/select-unit'], {
    queryParams: { returnUrl: state.url },
  });
  return false;
};
