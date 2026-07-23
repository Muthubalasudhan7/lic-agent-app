// src/app/features/dashboard/dashboard.component.ts
import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { AuthService } from '../../core/services/auth.service';
import { DashboardService, DashSummary, DueBuckets } from '../../core/services/dashboard.service';
import { LeadService } from '../../core/services/lead.service';
import { FollowUps } from '../../core/models/lead.model';
import { StatusPillComponent } from '../../shared/status-pill/status-pill.component';

@Component({
  selector:   'app-dashboard',
  standalone: true,
  imports: [
    CommonModule, RouterLink, TranslateModule, MatCardModule,
    MatIconModule, MatProgressBarModule, StatusPillComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrls:   ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit {
  private dash  = inject(DashboardService);
  private leads = inject(LeadService);
  user = inject(AuthService).getUser();

  loading = signal(true);
  summary = signal<DashSummary | null>(null);
  due = signal<DueBuckets>({ overdue: [], due_soon: [], upcoming: [] });
  followUps = signal<FollowUps>({ overdue: [], today: [], week: [], count: 0 });

  cards = [
    { key: 'total_customers', labelKey: 'DASH.TOTAL_CUSTOMERS', icon: 'groups',        tone: 'navy' },
    { key: 'due_this_month',  labelKey: 'DASH.DUE_THIS_MONTH',   icon: 'event',         tone: 'gold' },
    { key: 'overdue',         labelKey: 'DASH.OVERDUE',          icon: 'warning',       tone: 'red' },
    { key: 'maturing_soon',   labelKey: 'DASH.MATURING_SOON',    icon: 'workspace_premium', tone: 'blue' },
  ] as const;

  ngOnInit(): void {
    this.dash.summary().subscribe(s => this.summary.set(s));
    this.leads.followUps().subscribe(f => this.followUps.set(f));
    this.dash.due().subscribe({
      next: (d) => { this.due.set(d); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  count(key: string): number {
    const s = this.summary();
    return s ? (s as any)[key] ?? 0 : 0;
  }

  get nothingDue(): boolean {
    const d = this.due();
    return d.overdue.length === 0 && d.due_soon.length === 0 && d.upcoming.length === 0;
  }
}
