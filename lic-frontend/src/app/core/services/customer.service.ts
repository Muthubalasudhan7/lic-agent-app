// src/app/core/services/customer.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Customer, CustomerListItem, Paged } from '../models/customer.model';

@Injectable({ providedIn: 'root' })
export class CustomerService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/customers`;

  list(opts: { q?: string; status?: string; sort?: string; page?: number; limit?: number } = {}): Observable<Paged<CustomerListItem>> {
    let params = new HttpParams();
    if (opts.q)      params = params.set('q', opts.q);
    if (opts.status) params = params.set('status', opts.status);
    if (opts.sort)   params = params.set('sort', opts.sort);
    if (opts.page)   params = params.set('page', opts.page);
    if (opts.limit)  params = params.set('limit', opts.limit);
    return this.http.get<{ data: Paged<CustomerListItem> }>(this.base, { params }).pipe(map(r => r.data));
  }

  get(id: number): Observable<Customer> {
    return this.http.get<{ data: { customer: Customer } }>(`${this.base}/${id}`).pipe(map(r => r.data.customer));
  }

  create(dto: Customer): Observable<Customer> {
    return this.http.post<{ data: { customer: Customer } }>(this.base, dto).pipe(map(r => r.data.customer));
  }

  update(id: number, dto: Partial<Customer>): Observable<Customer> {
    return this.http.put<{ data: { customer: Customer } }>(`${this.base}/${id}`, dto).pipe(map(r => r.data.customer));
  }

  remove(id: number): Observable<unknown> {
    return this.http.delete(`${this.base}/${id}`);
  }
}
