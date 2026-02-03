import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  // State
  currentUser = signal<any>(null);
  permissions = signal<string[]>([]);

  // Track if we have finished checking the backend
  isLoaded = signal<boolean>(false);

  constructor() {
    const token = localStorage.getItem('auth_token');
    if (token) {
      this.fetchMe();
    } else {
      // No token = guest mode (loaded)
      this.isLoaded.set(true);
    }
  }

  fetchMe() {
    this.http.get<any>(`${environment.apiUrl}/auth/me`).subscribe({
      next: (res) => {
        this.currentUser.set(res);
        this.permissions.set(res.permissions || []);
        this.isLoaded.set(true);
      },
      error: (err) => {
        console.error('❌ AuthService Error:', err);

        // ONLY logout if the token is actually invalid (401)
        if (err.status === 401) {
          this.logout();
        } else {
          // For 500/404 errors, we stay "logged in" but with no data
          // This allows you to debug the issue in the console
          this.isLoaded.set(true);
        }
      }
    });
  }

  hasPermission(ruleName: string): boolean {
    return this.permissions().includes(ruleName);
  }

  logout() {
    localStorage.removeItem('auth_token');
    this.currentUser.set(null);
    this.permissions.set([]);
    this.isLoaded.set(true);
    this.router.navigate(['/login']);
  }
}
