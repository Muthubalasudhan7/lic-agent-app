// src/app/features/dashboard/dashboard.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule }      from '@angular/common';
import { TranslateModule }   from '@ngx-translate/core';
import { MatCardModule }     from '@angular/material/card';
import { MatIconModule }     from '@angular/material/icon';
import { AuthService }       from '../../core/services/auth.service';

@Component({
  selector:   'app-dashboard',
  standalone: true,
  imports:    [CommonModule, TranslateModule, MatCardModule, MatIconModule],
  template: `
    <h1 class="page-title">{{ 'DASHBOARD.TITLE' | translate }}</h1>
    <p class="welcome">{{ 'DASHBOARD.WELCOME' | translate }}, <strong>{{ user?.name }}</strong> 👋</p>

    <mat-card class="soon-card" appearance="outlined">
      <mat-icon class="soon-icon">insights</mat-icon>
      <p>{{ 'DASHBOARD.COMING_SOON' | translate }}</p>
    </mat-card>
  `,
  styles: [`
    .page-title { font-size: 24px; font-weight: 700; color: var(--lic-navy); margin-bottom: 4px; }
    .welcome { color: #4b5563; margin-bottom: 20px; }
    .soon-card {
      display: flex; flex-direction: column; align-items: center; gap: 12px;
      text-align: center; padding: 40px 24px; max-width: 520px; color: #6b7280;
    }
    .soon-icon { font-size: 48px; width: 48px; height: 48px; color: var(--lic-gold); }
  `],
})
export class DashboardComponent {
  user = inject(AuthService).getUser();
}
