// src/app/core/services/auth.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient }         from '@angular/common/http';
import { Router }             from '@angular/router';
import { Observable, tap }    from 'rxjs';
import { environment }        from '../../../environments/environment';

export interface LoginPayload { phone_no: string; password: string; }

export interface AuthUser {
  user_id:    number;
  name:       string;
  phone_no:   string;
  email:      string;
  user_type:  number;
  role_label: string;
  home_route: string;
}

export interface LoginResponse {
  success:    boolean;
  message:    string;
  data: {
    token:      string;
    expires_in: string;
    user:       AuthUser;
  };
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http   = inject(HttpClient);
  private router = inject(Router);

  private readonly TOKEN_KEY = 'moi_token';
  private readonly USER_KEY  = 'moi_user';

  // ── Login ───────────────────────────────────────────────────────────────
  login(payload: LoginPayload): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${environment.apiUrl}/auth/login`, payload).pipe(
      tap(res => {
        if (res.success) {
          this.saveSession(res.data.token, res.data.user);
        }
      })
    );
  }

  // ── Logout ──────────────────────────────────────────────────────────────
  logout(): void {
    // Notify backend (fire-and-forget — no refresh token to revoke)
    const token = this.getToken();
    if (token) {
      this.http.post(`${environment.apiUrl}/auth/logout`, {}).subscribe();
    }
    this.clearSession();
    this.router.navigate(['/login']);
  }

  // ── Session helpers ─────────────────────────────────────────────────────
  private saveSession(token: string, user: AuthUser): void {
    localStorage.setItem(this.TOKEN_KEY, token);
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  clearSession(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  getUser(): AuthUser | null {
    const raw = localStorage.getItem(this.USER_KEY);
    return raw ? JSON.parse(raw) : null;
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;
    try {
      // Decode JWT payload (no verify — server verifies on each request)
      const payload = JSON.parse(atob(token.split('.')[1]));
      const isExpired = payload.exp * 1000 < Date.now();
      if (isExpired) { this.clearSession(); return false; }
      return true;
    } catch {
      this.clearSession();
      return false;
    }
  }

  getUserType(): number | null {
    return this.getUser()?.user_type ?? null;
  }

  getHomeRoute(): string {
    return this.getUser()?.home_route ?? '/login';
  }

  // ── Change Password ─────────────────────────────────────────────────────
  changePassword(old_password: string, new_password: string): Observable<any> {
    return this.http.put(`${environment.apiUrl}/auth/change-password`, { old_password, new_password });
  }

  // ── Forgot / Reset Password ─────────────────────────────────────────────
  forgotPassword(email: string): Observable<any> {
    return this.http.post(`${environment.apiUrl}/auth/forgot-password`, { email });
  }

  resetPassword(email: string, otp: string, new_password: string): Observable<any> {
    return this.http.post(`${environment.apiUrl}/auth/reset-password`, { email, otp, new_password });
  }
}
