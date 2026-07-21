// src/app/features/writer/writer.routes.ts
import { Routes } from '@angular/router';
export const WRITER_ROUTES: Routes = [
  { path: 'home', loadComponent: () => import('./home/home.component').then(m => m.WriterHomeComponent) },
  { path: '', redirectTo: 'home', pathMatch: 'full' },
];
