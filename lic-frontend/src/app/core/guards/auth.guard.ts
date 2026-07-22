// src/app/core/guards/auth.guard.ts
import { inject }        from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService }   from '../services/auth.service';

// Redirects unauthenticated users to /login.
export const authGuard: CanActivateFn = () => {
  const auth   = inject(AuthService);
  const router = inject(Router);

  if (auth.isLoggedIn()) return true;

  router.navigate(['/login']);
  return false;
};

// Role guard — usage: canActivate: [authGuard, roleGuard(['agent'])].
// Single-agent app today; reserved for the future 'assistant' role.
export const roleGuard = (allowedRoles: string[]): CanActivateFn => () => {
  const auth   = inject(AuthService);
  const router = inject(Router);

  const role = auth.getRole();
  if (role && allowedRoles.includes(role)) return true;

  router.navigate(['/login']);
  return false;
};
