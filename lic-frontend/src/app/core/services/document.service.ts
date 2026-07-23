// src/app/core/services/document.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DocRecord } from '../models/document.model';

@Injectable({ providedIn: 'root' })
export class DocumentService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/documents`;

  list(customerId: number): Observable<DocRecord[]> {
    const params = new HttpParams().set('customer_id', customerId);
    return this.http.get<{ data: { documents: DocRecord[] } }>(this.base, { params })
      .pipe(map(r => r.data.documents));
  }

  upload(customerId: number, docType: string, file: File): Observable<DocRecord> {
    const fd = new FormData();
    fd.append('customer_id', String(customerId));
    fd.append('doc_type', docType);
    fd.append('file', file);
    return this.http.post<{ data: { document: DocRecord } }>(this.base, fd)
      .pipe(map(r => r.data.document));
  }

  // Fetch file bytes through the authenticated endpoint (JWT interceptor adds the header).
  blob(id: number, download = false): Observable<Blob> {
    const params = download ? new HttpParams().set('download', '1') : undefined;
    return this.http.get(`${this.base}/${id}/file`, { params, responseType: 'blob' });
  }

  remove(id: number): Observable<unknown> {
    return this.http.delete(`${this.base}/${id}`);
  }
}
