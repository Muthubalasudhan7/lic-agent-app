// src/app/features/auth/forgot-password/forgot-password.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule }      from '@angular/common';
import { RouterLink }        from '@angular/router';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule }   from '@ngx-translate/core';
import { AuthService }       from '../../../core/services/auth.service';

@Component({
  selector:    'app-forgot-password',
  standalone:  true,
  imports:     [CommonModule, RouterLink, ReactiveFormsModule, TranslateModule],
  templateUrl: './forgot-password.component.html',
  styleUrls:   ['../auth-card.scss'],
})
export class ForgotPasswordComponent {
  private fb   = inject(FormBuilder);
  private auth = inject(AuthService);

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  loading = false;
  sent    = false;

  get email() { return this.form.get('email')!; }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    this.auth.forgotPassword(this.form.value.email!).subscribe({
      next: () => { this.loading = false; this.sent = true; },
      error: () => { this.loading = false; this.sent = true; }, // no enumeration
    });
  }
}
