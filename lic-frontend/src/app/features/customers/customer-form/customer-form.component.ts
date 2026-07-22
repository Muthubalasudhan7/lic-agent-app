// src/app/features/customers/customer-form/customer-form.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { MatStepperModule } from '@angular/material/stepper';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, of, switchMap } from 'rxjs';
import { CustomerService } from '../../../core/services/customer.service';
import { PolicyService } from '../../../core/services/policy.service';
import { PAYMENT_MODES, PLAN_NAMES } from '../../../core/models/policy.model';

@Component({
  selector:   'app-customer-form',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, TranslateModule, MatStepperModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatDatepickerModule,
    MatNativeDateModule, MatButtonModule, MatIconModule, MatCheckboxModule,
  ],
  templateUrl: './customer-form.component.html',
  styleUrls:   ['./customer-form.component.scss'],
})
export class CustomerFormComponent implements OnInit {
  private fb       = inject(FormBuilder);
  private custApi  = inject(CustomerService);
  private polApi   = inject(PolicyService);
  private router   = inject(Router);
  private route    = inject(ActivatedRoute);
  private snack    = inject(MatSnackBar);

  modes = PAYMENT_MODES;
  plans = PLAN_NAMES;
  editId: number | null = null;
  saving = false;

  personal = this.fb.group({
    full_name:   ['', [Validators.required]],
    dob:         [null as Date | null],
    gender:      [null as string | null],
    mobile:      ['', [Validators.pattern(/^[0-9]{10}$/)]],
    alt_mobile:  ['', [Validators.pattern(/^[0-9]{10}$/)]],
    email:       ['', [Validators.email]],
    aadhar:      ['', [Validators.pattern(/^[0-9]{12}$/)]],
    pan:         ['', [Validators.pattern(/^[A-Za-z]{5}[0-9]{4}[A-Za-z]$/)]],
    address:     [''],
    village_town:[''],
    occupation:  [''],
  });

  // Policy step is optional; only validated when "add policy" is checked.
  addPolicy = this.fb.control(false);
  policy = this.fb.group({
    policy_number: [''],
    plan_name:     [null as string | null],
    plan_custom:   [''],
    sum_assured:   [null as number | null],
    premium_amount:[null as number | null],
    payment_mode:  [null as string | null],
    start_date:    [null as Date | null],
    policy_term:   [null as number | null],
    premium_paying_term: [null as number | null],
    next_due_date: [null as Date | null],
    maturity_date: [null as Date | null],
  });

  nominee = this.fb.group({
    nominee_name:         [''],
    nominee_relationship: [''],
    nominee_dob:          [null as Date | null],
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.editId = +id;
      this.custApi.get(this.editId).subscribe(c => {
        this.personal.patchValue({
          ...c,
          dob: c.dob ? new Date(c.dob) : null,
        } as any);
      });
    }
  }

  private toIso(d: Date | null | undefined): string | null {
    return d ? new Date(d).toISOString().slice(0, 10) : null;
  }

  save(): void {
    if (this.personal.invalid) { this.personal.markAllAsTouched(); return; }
    this.saving = true;

    const p = this.personal.value;
    const n = this.nominee.value;
    const dto: any = { ...p, ...n, dob: this.toIso(p.dob), nominee_dob: this.toIso(n.nominee_dob) };

    const save$ = this.editId
      ? this.custApi.update(this.editId, dto)
      : this.custApi.create(dto);

    save$.pipe(switchMap(cust => {
      const wantsPolicy = this.addPolicy.value && this.policy.value.policy_number;
      if (!this.editId && wantsPolicy) {
        const pv = this.policy.value;
        return this.polApi.create({
          customer_id: cust.id!,
          policy_number: pv.policy_number!,
          plan_name: pv.plan_name === '__custom__' ? pv.plan_custom : pv.plan_name,
          sum_assured: pv.sum_assured,
          premium_amount: pv.premium_amount,
          payment_mode: pv.payment_mode as any,
          start_date: this.toIso(pv.start_date),
          policy_term: pv.policy_term,
          premium_paying_term: pv.premium_paying_term,
          next_due_date: this.toIso(pv.next_due_date),
          maturity_date: this.toIso(pv.maturity_date),
        } as any).pipe(switchMap(() => of(cust)));
      }
      return of(cust);
    })).subscribe({
      next: (cust) => {
        this.saving = false;
        this.snack.open('✅', '', { duration: 1500 });
        this.router.navigate(['/customers', cust.id]);
      },
      error: (err) => {
        this.saving = false;
        this.snack.open(err.error?.message || 'Save failed', 'OK', { duration: 4000 });
      },
    });
  }

  cancel(): void {
    this.router.navigate(this.editId ? ['/customers', this.editId] : ['/customers']);
  }
}
