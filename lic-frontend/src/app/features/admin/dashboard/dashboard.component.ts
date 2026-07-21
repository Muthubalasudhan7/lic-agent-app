// src/app/features/admin/dashboard/dashboard.component.ts
import { Component, inject } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  template: `
    <div style="padding:40px;font-family:Inter,sans-serif">
      <h1 style="color:#7C3AED;font-size:28px;font-weight:800">🎉 Admin Dashboard</h1>
      <p style="color:#374151;margin-top:8px">Welcome, <strong>{{ user?.name }}</strong> — Sprint 4 will build this page fully.</p>
      <button (click)="logout()" style="margin-top:24px;padding:10px 20px;background:#7C3AED;color:#fff;border:none;border-radius:8px;cursor:pointer;font-size:14px;font-weight:600">
        Logout
      </button>
    </div>
  `,
})
export class AdminDashboardComponent {
  private auth = inject(AuthService);
  user = this.auth.getUser();
  logout() { this.auth.logout(); }
}
