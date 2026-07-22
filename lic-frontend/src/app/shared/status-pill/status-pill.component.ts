// src/app/shared/status-pill/status-pill.component.ts
import { Component, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { PolicyStatus } from '../../core/models/policy.model';

/** Colored pill for a policy status, translated. */
@Component({
  selector:   'app-status-pill',
  standalone: true,
  imports:    [TranslateModule],
  template:   `<span class="pill" [attr.data-s]="status">{{ 'STATUS.' + status | translate }}</span>`,
  styles: [`
    .pill {
      display: inline-block; padding: 3px 10px; border-radius: 999px;
      font-size: 12px; font-weight: 700; white-space: nowrap;
    }
    .pill[data-s="Active"]        { background:#dcfce7; color:#166534; }
    .pill[data-s="Due Soon"]      { background:#fef3c7; color:#92400e; }
    .pill[data-s="Overdue"]       { background:#fee2e2; color:#991b1b; }
    .pill[data-s="Lapsed"]        { background:#e5e7eb; color:#374151; }
    .pill[data-s="Matured"]       { background:#dbeafe; color:#1e40af; }
    .pill[data-s="Surrendered"]   { background:#ede9fe; color:#5b21b6; }
    .pill[data-s="Claim Settled"] { background:#cffafe; color:#155e75; }
  `],
})
export class StatusPillComponent {
  @Input() status: PolicyStatus = 'Active';
}
