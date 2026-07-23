// src/app/features/leads/lead-list/lead-list.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { LeadService } from '../../../core/services/lead.service';
import { Lead, LEAD_STATUSES } from '../../../core/models/lead.model';
import { LeadStatusPillComponent } from '../../../shared/lead-status-pill/lead-status-pill.component';

@Component({
  selector:   'app-lead-list',
  standalone: true,
  imports: [
    CommonModule, RouterLink, ReactiveFormsModule, TranslateModule,
    MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatProgressBarModule, LeadStatusPillComponent,
  ],
  templateUrl: './lead-list.component.html',
  styleUrls:   ['./lead-list.component.scss'],
})
export class LeadListComponent implements OnInit {
  private api    = inject(LeadService);
  private router = inject(Router);

  search = new FormControl('', { nonNullable: true });
  statuses = LEAD_STATUSES;
  statusFilter = '';

  leads: Lead[] = [];
  loading = false;

  ngOnInit(): void {
    this.load();
    this.search.valueChanges.pipe(debounceTime(300), distinctUntilChanged()).subscribe(() => this.load());
  }

  load(): void {
    this.loading = true;
    this.api.list({ q: this.search.value, status: this.statusFilter }).subscribe({
      next: (rows) => { this.leads = rows; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  open(id: number): void { this.router.navigate(['/leads', id]); }
}
