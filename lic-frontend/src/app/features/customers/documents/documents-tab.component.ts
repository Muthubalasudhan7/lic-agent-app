// src/app/features/customers/documents/documents-tab.component.ts
import { Component, Input, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { DocumentService } from '../../../core/services/document.service';
import { DocRecord, DOC_TYPES } from '../../../core/models/document.model';

const MAX = 5 * 1024 * 1024;
const OK_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];

interface DocView extends DocRecord { thumb?: SafeUrl | null; }

@Component({
  selector:   'app-documents-tab',
  standalone: true,
  imports: [
    CommonModule, TranslateModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatSelectModule, MatProgressBarModule,
  ],
  templateUrl: './documents-tab.component.html',
  styleUrls:   ['./documents-tab.component.scss'],
})
export class DocumentsTabComponent implements OnInit {
  @Input({ required: true }) customerId!: number;

  private api    = inject(DocumentService);
  private snack  = inject(MatSnackBar);
  private san    = inject(DomSanitizer);
  private i18n   = inject(TranslateService);

  types = DOC_TYPES;
  docType = 'aadhar';
  docs = signal<DocView[]>([]);
  dragOver = signal(false);
  uploading = signal(false);

  ngOnInit(): void { this.reload(); }

  reload(): void {
    this.api.list(this.customerId).subscribe(rows => {
      this.docs.set(rows);
      // Lazy-load image thumbnails through the authenticated endpoint.
      rows.forEach(d => {
        if (d.mime_type.startsWith('image/')) {
          this.api.blob(d.id).subscribe(b => {
            const url = this.san.bypassSecurityTrustUrl(URL.createObjectURL(b));
            this.docs.update(list => list.map(x => x.id === d.id ? { ...x, thumb: url } : x));
          });
        }
      });
    });
  }

  onDrop(e: DragEvent): void {
    e.preventDefault();
    this.dragOver.set(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) this.handle(file);
  }

  onPick(e: Event): void {
    const input = e.target as HTMLInputElement;
    if (input.files?.[0]) this.handle(input.files[0]);
    input.value = '';
  }

  private handle(file: File): void {
    if (!OK_TYPES.includes(file.type)) { this.toast('DOCS.INVALID_TYPE'); return; }
    if (file.size > MAX) { this.toast('DOCS.TOO_BIG'); return; }

    this.uploading.set(true);
    this.api.upload(this.customerId, this.docType, file).subscribe({
      next: () => { this.uploading.set(false); this.toast('DOCS.UPLOADED'); this.reload(); },
      error: (err) => { this.uploading.set(false); this.snack.open(err.error?.message || 'Failed', 'OK', { duration: 3500 }); },
    });
  }

  download(d: DocRecord): void {
    this.api.blob(d.id, true).subscribe(b => {
      const url = URL.createObjectURL(b);
      const a = document.createElement('a');
      a.href = url; a.download = d.original_name; a.click();
      URL.revokeObjectURL(url);
    });
  }

  remove(d: DocRecord): void {
    if (!confirm(this.tr('DOCS.DELETE_CONFIRM'))) return;
    this.api.remove(d.id).subscribe(() => this.reload());
  }

  isImage(d: DocRecord): boolean { return d.mime_type.startsWith('image/'); }
  sizeKb(d: DocRecord): number { return Math.max(1, Math.round(d.size_bytes / 1024)); }

  private toast(key: string): void { this.snack.open(this.tr(key), '', { duration: 2500 }); }
  private tr(key: string): string { return this.i18n.instant(key); }
}
