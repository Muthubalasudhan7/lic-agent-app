// src/app/core/services/dashboard.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PolicyStatus } from '../models/policy.model';

export interface DashSummary {
  total_customers: number;
  due_this_month: number;
  overdue: number;
  maturing_soon: number;
}

export interface DueItem {
  policy_id: number;
  customer_id: number;
  customer_name: string;
  policy_number: string;
  premium_amount: string | number | null;
  next_due_date: string;
  status: PolicyStatus;
}

export interface DueBuckets {
  overdue: DueItem[];
  due_soon: DueItem[];
  upcoming: DueItem[];
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/dashboard`;

  summary(): Observable<DashSummary> {
    return this.http.get<{ data: DashSummary }>(`${this.base}/summary`).pipe(map(r => r.data));
  }

  due(days = 30): Observable<DueBuckets> {
    const params = new HttpParams().set('days', days);
    return this.http.get<{ data: DueBuckets }>(`${this.base}/due`, { params }).pipe(map(r => r.data));
  }
}
