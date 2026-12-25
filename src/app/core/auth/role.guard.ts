import { inject } from '@angular/core';
import type { CanActivateFn } from '@angular/router';
import { Router } from '@angular/router';
import type { AppRole } from './auth.models';
import { AuthSessionStore } from './auth-session.store';

export const roleGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const auth = inject(AuthSessionStore);
  const allowedRoles = (route.data['roles'] ?? []) as readonly AppRole[];

  if (!auth.hasValidSession()) {
    return router.createUrlTree(['/auth/sign-in'], {
      queryParams: { returnUrl: state.url },
    });
  }

  // Protected routes must declare at least one allowed role. Fail closed when
  // route metadata is missing or empty so a configuration mistake cannot grant access.
  if (allowedRoles.length === 0) {
    return router.createUrlTree(['/forbidden']);
  }

  return auth.hasAnyRole(allowedRoles) ? true : router.createUrlTree(['/forbidden']);
};
