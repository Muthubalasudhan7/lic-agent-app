// src/app/shared/lead-status-pill/lead-status-pill.component.ts
import { Component, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { LeadStatus } from '../../core/models/lead.model';

@Component({
  selector:   'app-lead-status-pill',
  standalone: true,
  imports:    [TranslateModule],
  template:   `<span class="pill" [attr.data-s]="status">{{ 'LEAD_STATUS.' + status | translate }}</span>`,
  styles: [`
    .pill { display:inline-block; padding:3px 10px; border-radius:999px; font-size:12px; font-weight:700; white-space:nowrap; }
    .pill[data-s="New"]               { background:#e0e7ff; color:#3730a3; }
    .pill[data-s="Contacted"]         { background:#dbeafe; color:#1e40af; }
    .pill[data-s="Meeting Scheduled"] { background:#fef3c7; color:#92400e; }
    .pill[data-s="Met"]               { background:#cffafe; color:#155e75; }
    .pill[data-s="Interested"]        { background:#dcfce7; color:#166534; }
    .pill[data-s="Converted"]         { background:#bbf7d0; color:#14532d; }
    .pill[data-s="Not Interested"]    { background:#fee2e2; color:#991b1b; }
  `],
})
export class LeadStatusPillComponent {
  @Input() status: LeadStatus = 'New';
}
