// src/app/features/customer/home/home.component.ts
import { Component, inject } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
@Component({
  selector: 'app-customer-home', standalone: true,
  template: `<div style="padding:40px;font-family:Inter,sans-serif"><h1 style="color:#059669;font-size:28px;font-weight:800">🎉 Customer Home</h1><p style="color:#374151;margin-top:8px">Welcome, <strong>{{ user?.name }}</strong> — Your events will appear here.</p><button (click)="logout()" style="margin-top:24px;padding:10px 20px;background:#059669;color:#fff;border:none;border-radius:8px;cursor:pointer;font-size:14px;font-weight:600">Logout</button></div>`,
})
export class CustomerHomeComponent {
  private auth = inject(AuthService);
  user = this.auth.getUser();
  logout() { this.auth.logout(); }
}
