import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap, catchError, of } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';

const TOKEN_KEY = 'auth_token';

export interface AuthUser {
  id: number;
  email: string;
  fullName: string;
  role?: string;
}

export interface LoginResponse {
  success: boolean;
  token: string;
  user: AuthUser;
}

export interface SignupResponse {
  success: boolean;
  token: string;
  user: AuthUser;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private tokenSignal = signal<string | null>(this.getStoredToken());
  private currentUserSignal = signal<AuthUser | null>(null);

  readonly isLoggedIn = computed(() => !!this.tokenSignal());
  readonly currentUser = computed(() => this.currentUserSignal());

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    if (this.tokenSignal()) {
      this.fetchMe().subscribe();
    }
  }

  private getStoredToken(): string | null {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(TOKEN_KEY);
  }

  private setToken(token: string | null): void {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
    this.tokenSignal.set(token);
  }

  getToken(): string | null {
    return this.tokenSignal();
  }

  login(email: string, password: string) {
    return this.http.post<LoginResponse>(`${API_BASE_URL}/auth/login`, { email, password }).pipe(
      tap((res) => {
        this.setToken(res.token);
        this.currentUserSignal.set(res.user);
      })
    );
  }

  signup(email: string, password: string, fullName: string) {
    return this.http
      .post<SignupResponse>(`${API_BASE_URL}/auth/signup`, { email, password, fullName })
      .pipe(
        tap((res) => {
          this.setToken(res.token);
          this.currentUserSignal.set(res.user);
        })
      );
  }

  logout(): void {
    this.setToken(null);
    this.currentUserSignal.set(null);
    this.router.navigate(['/login']);
  }

  fetchMe() {
    return this.http
      .get<{ success: boolean; user: AuthUser }>(`${API_BASE_URL}/auth/me`)
      .pipe(
        tap((res) => this.currentUserSignal.set(res.user)),
        catchError(() => {
          this.setToken(null);
          this.currentUserSignal.set(null);
          return of(null);
        })
      );
  }
}
