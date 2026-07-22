// src/app/core/services/policy.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Policy } from '../models/policy.model';

@Injectable({ providedIn: 'root' })
export class PolicyService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/policies`;

  listByCustomer(customerId: number): Observable<Policy[]> {
    const params = new HttpParams().set('customer_id', customerId);
    return this.http.get<{ data: { policies: Policy[] } }>(this.base, { params }).pipe(map(r => r.data.policies));
  }

  create(dto: Policy): Observable<Policy> {
    return this.http.post<{ data: { policy: Policy } }>(this.base, dto).pipe(map(r => r.data.policy));
  }

  update(id: number, dto: Partial<Policy>): Observable<Policy> {
    return this.http.put<{ data: { policy: Policy } }>(`${this.base}/${id}`, dto).pipe(map(r => r.data.policy));
  }

  remove(id: number): Observable<unknown> {
    return this.http.delete(`${this.base}/${id}`);
  }
}
