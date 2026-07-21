// src/app/features/writer/home/home.component.ts
import { Component, inject } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
@Component({
  selector: 'app-writer-home', standalone: true,
  template: `<div style="padding:40px;font-family:Inter,sans-serif"><h1 style="color:#D97706;font-size:28px;font-weight:800">🎉 Writer Home</h1><p style="color:#374151;margin-top:8px">Welcome, <strong>{{ user?.name }}</strong> — Your event assignment will appear here.</p><button (click)="logout()" style="margin-top:24px;padding:10px 20px;background:#D97706;color:#fff;border:none;border-radius:8px;cursor:pointer;font-size:14px;font-weight:600">Logout</button></div>`,
})
export class WriterHomeComponent {
  private auth = inject(AuthService);
  user = this.auth.getUser();
  logout() { this.auth.logout(); }
}
