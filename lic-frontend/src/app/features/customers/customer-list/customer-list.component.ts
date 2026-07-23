// src/app/features/customers/customer-list/customer-list.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { CustomerService } from '../../../core/services/customer.service';
import { ReportsService } from '../../../core/services/reports.service';
import { CustomerListItem } from '../../../core/models/customer.model';
import { PolicyStatus } from '../../../core/models/policy.model';
import { ImportDialogComponent } from '../import-dialog/import-dialog.component';

@Component({
  selector:   'app-customer-list',
  standalone: true,
  imports: [
    CommonModule, RouterLink, ReactiveFormsModule, TranslateModule,
    MatTableModule, MatButtonModule, MatIconModule, MatInputModule,
    MatFormFieldModule, MatPaginatorModule, MatProgressBarModule,
    MatSelectModule, MatDialogModule,
  ],
  templateUrl: './customer-list.component.html',
  styleUrls:   ['./customer-list.component.scss'],
})
export class CustomerListComponent implements OnInit {
  private api     = inject(CustomerService);
  private reports = inject(ReportsService);
  private dialog  = inject(MatDialog);
  private router  = inject(Router);

  search = new FormControl('', { nonNullable: true });
  cols = ['full_name', 'mobile', 'village_town', 'policy_count', 'actions'];

  statuses: PolicyStatus[] = ['Active', 'Due Soon', 'Overdue', 'Lapsed', 'Matured', 'Surrendered', 'Claim Settled'];
  statusFilter = '';
  sort = 'name';

  rows: CustomerListItem[] = [];
  total = 0;
  page = 1;
  limit = 10;
  loading = false;

  ngOnInit(): void {
    this.load();
    this.search.valueChanges.pipe(debounceTime(300), distinctUntilChanged())
      .subscribe(() => { this.page = 1; this.load(); });
  }

  load(): void {
    this.loading = true;
    this.api.list({ q: this.search.value, status: this.statusFilter, sort: this.sort, page: this.page, limit: this.limit }).subscribe({
      next: (res) => { this.rows = res.items; this.total = res.total; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  applyFilters(): void { this.page = 1; this.load(); }

  exportCsv(): void { this.reports.exportCustomers(); }

  openImport(): void {
    this.dialog.open(ImportDialogComponent, { width: '480px' })
      .afterClosed().subscribe(changed => { if (changed) this.load(); });
  }

  onPage(e: PageEvent): void {
    this.page = e.pageIndex + 1;
    this.limit = e.pageSize;
    this.load();
  }

  open(id: number): void { this.router.navigate(['/customers', id]); }
}
