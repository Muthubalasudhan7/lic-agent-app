// src/app/features/not-found/not-found.component.ts
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector:   'app-not-found',
  standalone: true,
  imports:    [RouterLink, TranslateModule, MatButtonModule, MatIconModule],
  template: `
    <div class="nf">
      <mat-icon>explore_off</mat-icon>
      <h1>{{ 'NOTFOUND.TITLE' | translate }}</h1>
      <p>{{ 'NOTFOUND.SUB' | translate }}</p>
      <a mat-flat-button color="primary" routerLink="/dashboard">
        <mat-icon>home</mat-icon> {{ 'NOTFOUND.HOME' | translate }}
      </a>
    </div>
  `,
  styles: [`
    .nf { text-align: center; padding: 64px 24px; color: #6b7280; }
    .nf mat-icon { font-size: 64px; width: 64px; height: 64px; color: var(--lic-navy-050); }
    .nf h1 { font-size: 22px; color: var(--lic-navy); margin: 12px 0 4px; }
    .nf p { margin-bottom: 20px; }
  `],
})
export class NotFoundComponent {}
