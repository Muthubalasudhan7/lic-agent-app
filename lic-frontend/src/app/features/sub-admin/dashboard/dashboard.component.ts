// src/app/features/sub-admin/dashboard/dashboard.component.ts
import { Component, inject } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
@Component({
  selector: 'app-sub-admin-dashboard', standalone: true,
  template: `<div style="padding:40px;font-family:Inter,sans-serif"><h1 style="color:#0D9488;font-size:28px;font-weight:800">🎉 Sub-Admin Dashboard</h1><p style="color:#374151;margin-top:8px">Welcome, <strong>{{ user?.name }}</strong></p><button (click)="logout()" style="margin-top:24px;padding:10px 20px;background:#0D9488;color:#fff;border:none;border-radius:8px;cursor:pointer;font-size:14px;font-weight:600">Logout</button></div>`,
})
export class SubAdminDashboardComponent {
  private auth = inject(AuthService);
  user = this.auth.getUser();
  logout() { this.auth.logout(); }
}
