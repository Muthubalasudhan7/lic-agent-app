// src/app/core/guards/auth.guard.ts
import { inject }        from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { Router }        from '@angular/router';
import { AuthService }   from '../services/auth.service';

// Redirects unauthenticated users to /login
export const authGuard: CanActivateFn = (_route, _state) => {
  const auth   = inject(AuthService);
  const router = inject(Router);

  if (auth.isLoggedIn()) return true;

  router.navigate(['/login']);
  return false;
};

// ─────────────────────────────────────────────────────────────────────────────
// src/app/core/guards/role.guard.ts
// Usage in routes: canActivate: [authGuard, roleGuard([1, 2])]
// ─────────────────────────────────────────────────────────────────────────────
import { CanActivateFn, ActivatedRouteSnapshot } from '@angular/router';

export const roleGuard = (allowedTypes: number[]): CanActivateFn =>
  (_route: ActivatedRouteSnapshot, _state) => {
    const auth   = inject(AuthService);
    const router = inject(Router);

    const userType = auth.getUserType();
    if (userType !== null && allowedTypes.includes(userType)) return true;

    // Redirect to their correct home if logged in but wrong role
    const home = auth.getHomeRoute();
    router.navigate([home]);
    return false;
  };
