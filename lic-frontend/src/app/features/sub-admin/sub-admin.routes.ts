// src/app/features/sub-admin/sub-admin.routes.ts
import { Routes } from '@angular/router';
export const SUB_ADMIN_ROUTES: Routes = [
  { path: 'dashboard', loadComponent: () => import('./dashboard/dashboard.component').then(m => m.SubAdminDashboardComponent) },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
];
