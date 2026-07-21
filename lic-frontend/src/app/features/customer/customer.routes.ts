// src/app/features/customer/customer.routes.ts
import { Routes } from '@angular/router';
export const CUSTOMER_ROUTES: Routes = [
  { path: 'home', loadComponent: () => import('./home/home.component').then(m => m.CustomerHomeComponent) },
  { path: '', redirectTo: 'home', pathMatch: 'full' },
];
