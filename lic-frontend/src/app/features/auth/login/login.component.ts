// src/app/features/auth/login/login.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule }              from '@angular/common';
import { Router, ActivatedRoute }    from '@angular/router';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AuthService }               from '../../../core/services/auth.service';

@Component({
  selector:   'app-login',
  standalone: true,
  imports:    [CommonModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './login.component.html',
  styleUrls:   ['./login.component.scss'],
})
export class LoginComponent implements OnInit {
  private fb      = inject(FormBuilder);
  private auth    = inject(AuthService);
  private router  = inject(Router);
  private route   = inject(ActivatedRoute);
  translate       = inject(TranslateService);

  form = this.fb.group({
    phone_no: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
    password: ['', [Validators.required, Validators.minLength(4)]],
  });

  loading        = false;
  errorMsg       = '';
  showPassword   = false;
  sessionExpired = false;
  currentLang    = 'en';

  ngOnInit(): void {
    // Redirect if already logged in
    if (this.auth.isLoggedIn()) {
      this.router.navigate([this.auth.getHomeRoute()]);
      return;
    }
    // Show session expired message if redirected from 401
    this.route.queryParams.subscribe(p => {
      this.sessionExpired = p['reason'] === 'session_expired';
    });
  }

  get phone() { return this.form.get('phone_no')!; }
  get password() { return this.form.get('password')!; }

  toggleLang(): void {
    this.currentLang = this.currentLang === 'en' ? 'ta' : 'en';
    this.translate.use(this.currentLang);
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    this.loading  = true;
    this.errorMsg = '';

    this.auth.login(this.form.value as any).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success) {
          this.router.navigate([res.data.user.home_route]);
        }
      },
      error: (err) => {
        this.loading  = false;
        this.errorMsg = err.error?.message || 'Login failed. Please try again.';
      },
    });
  }
}
