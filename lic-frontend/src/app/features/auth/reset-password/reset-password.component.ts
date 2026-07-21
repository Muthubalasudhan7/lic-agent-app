// src/app/features/auth/reset-password/reset-password.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule }      from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { FormBuilder, Validators, ReactiveFormsModule, AbstractControl } from '@angular/forms';
import { TranslateModule }   from '@ngx-translate/core';
import { AuthService }       from '../../../core/services/auth.service';

@Component({
  selector:    'app-reset-password',
  standalone:  true,
  imports:     [CommonModule, RouterLink, ReactiveFormsModule, TranslateModule],
  templateUrl: './reset-password.component.html',
  styleUrls:   ['../auth-card.scss'],
})
export class ResetPasswordComponent implements OnInit {
  private fb    = inject(FormBuilder);
  private auth  = inject(AuthService);
  private route = inject(ActivatedRoute);

  token = '';
  loading = false;
  success = false;
  errorMsg = '';

  form = this.fb.group(
    {
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirm:  ['', [Validators.required]],
    },
    { validators: [this.matchValidator] },
  );

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token') ?? '';
    if (!this.token) this.errorMsg = 'INVALID_LINK';
  }

  private matchValidator(group: AbstractControl) {
    const p = group.get('password')?.value;
    const c = group.get('confirm')?.value;
    return p && c && p !== c ? { mismatch: true } : null;
  }

  get password() { return this.form.get('password')!; }
  get confirm()  { return this.form.get('confirm')!; }

  onSubmit(): void {
    if (!this.token) { this.errorMsg = 'INVALID_LINK'; return; }
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    this.loading = true;
    this.errorMsg = '';
    this.auth.resetPassword(this.token, this.form.value.password!).subscribe({
      next: () => { this.loading = false; this.success = true; },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err.error?.message || 'INVALID_LINK';
      },
    });
  }
}
