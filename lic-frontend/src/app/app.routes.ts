// src/app/app.routes.ts
import { Routes }  from '@angular/router';
import { authGuard, roleGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Default redirect
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // Public — Login
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then(m => m.LoginComponent),
  },

  // ── Admin (user_type = 1) ─────────────────────────────────────────────
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard([1])],
    loadChildren: () =>
      import('./features/admin/admin.routes').then(m => m.ADMIN_ROUTES),
  },

  // ── Sub-Admin (user_type = 2) ─────────────────────────────────────────
  {
    path: 'sub-admin',
    canActivate: [authGuard, roleGuard([2])],
    loadChildren: () =>
      import('./features/sub-admin/sub-admin.routes').then(m => m.SUB_ADMIN_ROUTES),
  },

  // ── Writer (user_type = 3) ────────────────────────────────────────────
  {
    path: 'writer',
    canActivate: [authGuard, roleGuard([3])],
    loadChildren: () =>
      import('./features/writer/writer.routes').then(m => m.WRITER_ROUTES),
  },

  // ── Customer (user_type = 4) ──────────────────────────────────────────
  {
    path: 'customer',
    canActivate: [authGuard, roleGuard([4])],
    loadChildren: () =>
      import('./features/customer/customer.routes').then(m => m.CUSTOMER_ROUTES),
  },

  // Catch-all
  { path: '**', redirectTo: 'login' },
];
