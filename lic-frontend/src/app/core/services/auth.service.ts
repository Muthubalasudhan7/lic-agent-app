// src/app/core/services/auth.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient }         from '@angular/common/http';
import { Router }             from '@angular/router';
import { Observable, tap }    from 'rxjs';
import { environment }        from '../../../environments/environment';

export interface LoginPayload { identifier: string; password: string; }

export interface AuthUser {
  id:     number;
  name:   string;
  mobile: string;
  email:  string;
  role:   'agent' | 'assistant';
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: { token: string; expires_in: string; user: AuthUser };
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http   = inject(HttpClient);
  private router = inject(Router);

  private readonly TOKEN_KEY = 'lic_token';
  private readonly USER_KEY  = 'lic_user';

  // ── Login ───────────────────────────────────────────────────────────────
  login(payload: LoginPayload): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${environment.apiUrl}/auth/login`, payload).pipe(
      tap(res => { if (res.success) this.saveSession(res.data.token, res.data.user); })
    );
  }

  // ── Logout ──────────────────────────────────────────────────────────────
  logout(): void {
    if (this.getToken()) {
      this.http.post(`${environment.apiUrl}/auth/logout`, {}).subscribe({ error: () => {} });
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

  getToken(): string | null { return localStorage.getItem(this.TOKEN_KEY); }

  getUser(): AuthUser | null {
    const raw = localStorage.getItem(this.USER_KEY);
    return raw ? JSON.parse(raw) as AuthUser : null;
  }

  getRole(): string | null { return this.getUser()?.role ?? null; }

  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      if (payload.exp * 1000 < Date.now()) { this.clearSession(); return false; }
      return true;
    } catch {
      this.clearSession();
      return false;
    }
  }

  // ── Password flows ──────────────────────────────────────────────────────
  changePassword(old_password: string, new_password: string): Observable<any> {
    return this.http.put(`${environment.apiUrl}/auth/change-password`, { old_password, new_password });
  }

  forgotPassword(email: string): Observable<any> {
    return this.http.post(`${environment.apiUrl}/auth/forgot-password`, { email });
  }

  resetPassword(token: string, new_password: string): Observable<any> {
    return this.http.post(`${environment.apiUrl}/auth/reset-password`, { token, new_password });
  }
}
