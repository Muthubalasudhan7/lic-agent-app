// src/app/features/auth/login/login.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule }              from '@angular/common';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule }           from '@ngx-translate/core';
import { AuthService }               from '../../../core/services/auth.service';
import { LanguageToggleComponent }   from '../../../shared/language-toggle/language-toggle.component';

@Component({
  selector:   'app-login',
  standalone: true,
  imports:    [CommonModule, RouterLink, ReactiveFormsModule, TranslateModule, LanguageToggleComponent],
  templateUrl: './login.component.html',
  styleUrls:   ['../auth-card.scss', './login.component.scss'],
})
export class LoginComponent implements OnInit {
  private fb     = inject(FormBuilder);
  private auth   = inject(AuthService);
  private router = inject(Router);
  private route  = inject(ActivatedRoute);

  form = this.fb.group({
    identifier: ['', [Validators.required]],
    password:   ['', [Validators.required, Validators.minLength(6)]],
  });

  loading        = false;
  errorMsg       = '';
  showPassword   = false;
  sessionExpired = false;

  ngOnInit(): void {
    if (this.auth.isLoggedIn()) {
      this.router.navigate(['/dashboard']);
      return;
    }
    this.sessionExpired = this.route.snapshot.queryParamMap.get('reason') === 'session_expired';
  }

  get identifier() { return this.form.get('identifier')!; }
  get password()   { return this.form.get('password')!; }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    this.loading  = true;
    this.errorMsg = '';

    this.auth.login(this.form.value as any).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success) this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading  = false;
        this.errorMsg = err.error?.message || 'Login failed. Please try again.';
      },
    });
  }
}
