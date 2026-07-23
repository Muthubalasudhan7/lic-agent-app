// src/app/features/customers/customer-detail/customer-detail.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CustomerService } from '../../../core/services/customer.service';
import { PolicyService } from '../../../core/services/policy.service';
import { PaymentService } from '../../../core/services/payment.service';
import { Customer } from '../../../core/models/customer.model';
import { Policy, PAYMENT_MODES, PLAN_NAMES } from '../../../core/models/policy.model';
import { Payment, PAYMENT_METHODS } from '../../../core/models/payment.model';
import { StatusPillComponent } from '../../../shared/status-pill/status-pill.component';
import { DocumentsTabComponent } from '../documents/documents-tab.component';

@Component({
  selector:   'app-customer-detail',
  standalone: true,
  imports: [
    CommonModule, RouterLink, ReactiveFormsModule, TranslateModule,
    MatTabsModule, MatCardModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatDatepickerModule,
    MatNativeDateModule, MatTableModule, StatusPillComponent, DocumentsTabComponent,
  ],
  templateUrl: './customer-detail.component.html',
  styleUrls:   ['./customer-detail.component.scss'],
})
export class CustomerDetailComponent implements OnInit {
  private route   = inject(ActivatedRoute);
  private router  = inject(Router);
  private fb      = inject(FormBuilder);
  private custApi = inject(CustomerService);
  private polApi  = inject(PolicyService);
  private payApi  = inject(PaymentService);
  private snack   = inject(MatSnackBar);

  modes = PAYMENT_MODES;
  plans = PLAN_NAMES;
  methods = PAYMENT_METHODS;

  id!: number;
  customer?: Customer;
  policies: Policy[] = [];

  showPolicyForm = false;
  policyForm = this.fb.group({
    policy_number: ['', Validators.required],
    plan_name:     [null as string | null],
    sum_assured:   [null as number | null],
    premium_amount:[null as number | null],
    payment_mode:  [null as string | null],
    next_due_date: [null as Date | null],
    maturity_date: [null as Date | null],
  });

  selectedPolicyId: number | null = null;
  payments: Payment[] = [];
  payCols = ['date_paid', 'amount', 'mode', 'receipt_number', 'late_fee', 'actions'];
  showPaymentForm = false;
  paymentForm = this.fb.group({
    date_paid:      [null as Date | null, Validators.required],
    amount:         [null as number | null, Validators.required],
    mode:           [null as string | null],
    receipt_number: [''],
    late_fee:       [0],
  });

  ngOnInit(): void {
    this.id = +this.route.snapshot.paramMap.get('id')!;
    this.reload();
  }

  reload(): void {
    this.custApi.get(this.id).subscribe(c => {
      this.customer = c;
      this.policies = c.policies || [];
      if (!this.selectedPolicyId && this.policies.length) {
        this.selectPolicy(this.policies[0].id!);
      }
    });
  }

  edit(): void { this.router.navigate(['/customers', this.id, 'edit']); }

  private toIso(d: Date | null | undefined): string | null {
    return d ? new Date(d).toISOString().slice(0, 10) : null;
  }

  // ── Policies ──────────────────────────────────────────────────────────
  savePolicy(): void {
    if (this.policyForm.invalid) { this.policyForm.markAllAsTouched(); return; }
    const v = this.policyForm.value;
    this.polApi.create({
      customer_id: this.id,
      policy_number: v.policy_number!,
      plan_name: v.plan_name,
      sum_assured: v.sum_assured,
      premium_amount: v.premium_amount,
      payment_mode: v.payment_mode as any,
      next_due_date: this.toIso(v.next_due_date),
      maturity_date: this.toIso(v.maturity_date),
    } as Policy).subscribe({
      next: () => {
        this.snack.open('✅', '', { duration: 1200 });
        this.showPolicyForm = false;
        this.policyForm.reset({ late_fee: 0 } as any);
        this.reload();
      },
      error: (e) => this.snack.open(e.error?.message || 'Failed', 'OK', { duration: 3000 }),
    });
  }

  deletePolicy(p: Policy): void {
    if (!confirm('Delete this policy?')) return;
    this.polApi.remove(p.id!).subscribe(() => {
      if (this.selectedPolicyId === p.id) { this.selectedPolicyId = null; this.payments = []; }
      this.reload();
    });
  }

  // ── Payments ──────────────────────────────────────────────────────────
  selectPolicy(policyId: number): void {
    this.selectedPolicyId = policyId;
    this.payApi.listByPolicy(policyId).subscribe(rows => this.payments = rows);
  }

  savePayment(): void {
    if (!this.selectedPolicyId || this.paymentForm.invalid) { this.paymentForm.markAllAsTouched(); return; }
    const v = this.paymentForm.value;
    this.payApi.create({
      policy_id: this.selectedPolicyId,
      date_paid: this.toIso(v.date_paid)!,
      amount: v.amount!,
      mode: v.mode as any,
      receipt_number: v.receipt_number,
      late_fee: v.late_fee,
    }).subscribe({
      next: () => {
        this.snack.open('✅', '', { duration: 1200 });
        this.showPaymentForm = false;
        this.paymentForm.reset({ late_fee: 0 } as any);
        this.selectPolicy(this.selectedPolicyId!);
      },
      error: (e) => this.snack.open(e.error?.message || 'Failed', 'OK', { duration: 3000 }),
    });
  }

  deletePayment(p: Payment): void {
    if (!confirm('Delete this payment?')) return;
    this.payApi.remove(p.id!).subscribe(() => this.selectPolicy(this.selectedPolicyId!));
  }
}
