// src/app/core/services/payment.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Payment } from '../models/payment.model';

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/payments`;

  listByPolicy(policyId: number): Observable<Payment[]> {
    const params = new HttpParams().set('policy_id', policyId);
    return this.http.get<{ data: { payments: Payment[] } }>(this.base, { params }).pipe(map(r => r.data.payments));
  }

  create(dto: Payment): Observable<Payment> {
    return this.http.post<{ data: { payment: Payment } }>(this.base, dto).pipe(map(r => r.data.payment));
  }

  remove(id: number): Observable<unknown> {
    return this.http.delete(`${this.base}/${id}`);
  }
}
