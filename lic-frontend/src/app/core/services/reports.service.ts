// src/app/core/services/reports.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ImportResult {
  created: number;
  skipped: number;
  errors: { row: number; message: string }[];
}

@Injectable({ providedIn: 'root' })
export class ReportsService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/reports`;

  private downloadBlob(path: string, filename: string): void {
    this.http.get(`${this.base}/${path}`, { responseType: 'blob' }).subscribe(b => {
      const url = URL.createObjectURL(b);
      const a = document.createElement('a');
      a.href = url; a.download = filename; a.click();
      URL.revokeObjectURL(url);
    });
  }

  exportCustomers(): void { this.downloadBlob('customers.csv', 'lic-customers.csv'); }
  downloadTemplate(): void { this.downloadBlob('template.csv', 'lic-import-template.csv'); }

  import(file: File): Observable<ImportResult> {
    const fd = new FormData();
    fd.append('file', file);
    return this.http.post<{ data: ImportResult }>(`${this.base}/import`, fd).pipe(map(r => r.data));
  }
}
