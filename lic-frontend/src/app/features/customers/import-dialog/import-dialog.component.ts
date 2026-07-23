// src/app/features/customers/import-dialog/import-dialog.component.ts
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { ReportsService, ImportResult } from '../../../core/services/reports.service';

@Component({
  selector:   'app-import-dialog',
  standalone: true,
  imports: [
    CommonModule, TranslateModule, MatDialogModule, MatButtonModule,
    MatIconModule, MatProgressBarModule,
  ],
  templateUrl: './import-dialog.component.html',
  styleUrls:   ['./import-dialog.component.scss'],
})
export class ImportDialogComponent {
  private reports = inject(ReportsService);
  private ref     = inject(MatDialogRef<ImportDialogComponent>);

  busy = signal(false);
  result = signal<ImportResult | null>(null);

  template(): void { this.reports.downloadTemplate(); }

  onPick(e: Event): void {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;

    this.busy.set(true);
    this.reports.import(file).subscribe({
      next: (r) => { this.busy.set(false); this.result.set(r); },
      error: () => { this.busy.set(false); this.result.set({ created: 0, skipped: 0, errors: [{ row: 0, message: 'Import failed' }] }); },
    });
  }

  close(): void { this.ref.close(!!this.result()); }
}
