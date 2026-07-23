// src/app/features/leads/lead-form/lead-form.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, Validators, ReactiveFormsModule, FormControl } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { debounceTime, switchMap, of } from 'rxjs';
import { LeadService } from '../../../core/services/lead.service';
import { CustomerService } from '../../../core/services/customer.service';
import { CustomerListItem } from '../../../core/models/customer.model';
import { LEAD_STATUSES } from '../../../core/models/lead.model';

@Component({
  selector:   'app-lead-form',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, TranslateModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatDatepickerModule, MatNativeDateModule,
    MatAutocompleteModule, MatButtonModule, MatIconModule,
  ],
  templateUrl: './lead-form.component.html',
  styleUrls:   ['./lead-form.component.scss'],
})
export class LeadFormComponent implements OnInit {
  private fb      = inject(FormBuilder);
  private api     = inject(LeadService);
  private custApi = inject(CustomerService);
  private router  = inject(Router);
  private route   = inject(ActivatedRoute);
  private snack   = inject(MatSnackBar);

  statuses = LEAD_STATUSES;
  editId: number | null = null;
  saving = false;

  custSearch = new FormControl('');
  custResults: CustomerListItem[] = [];

  form = this.fb.group({
    customer_id:     [null as number | null],
    name:            ['', [Validators.required]],
    mobile:          ['', [Validators.pattern(/^[0-9]{10}$/)]],
    purpose:         [''],
    status:          ['New'],
    commitment_date: [null as Date | null],
    notes:           [''],
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.editId = +id;
      this.api.get(this.editId).subscribe(l => this.form.patchValue({
        ...l, commitment_date: l.commitment_date ? new Date(l.commitment_date) : null,
      } as any));
    }

    this.custSearch.valueChanges.pipe(
      debounceTime(250),
      switchMap(v => (typeof v === 'string' && v.trim()) ? this.custApi.list({ q: v, limit: 6 }) : of({ items: [] as CustomerListItem[], total: 0, page: 1, limit: 6 })),
    ).subscribe(res => this.custResults = res.items);
  }

  pickCustomer(c: CustomerListItem): void {
    this.form.patchValue({ customer_id: c.id, name: c.full_name, mobile: c.mobile });
    this.custSearch.setValue(c.full_name, { emitEvent: false });
  }

  clearCustomer(): void {
    this.form.patchValue({ customer_id: null });
    this.custSearch.setValue('', { emitEvent: false });
    this.custResults = [];
  }

  private toIso(d: Date | null | undefined): string | null {
    return d ? new Date(d).toISOString().slice(0, 10) : null;
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    const v = this.form.value;
    const dto: any = { ...v, commitment_date: this.toIso(v.commitment_date) };
    const save$ = this.editId ? this.api.update(this.editId, dto) : this.api.create(dto);
    save$.subscribe({
      next: (lead) => { this.saving = false; this.snack.open('✅', '', { duration: 1200 }); this.router.navigate(['/leads', lead.id]); },
      error: (err) => { this.saving = false; this.snack.open(err.error?.message || 'Failed', 'OK', { duration: 3500 }); },
    });
  }

  cancel(): void { this.router.navigate(this.editId ? ['/leads', this.editId] : ['/leads']); }
}
