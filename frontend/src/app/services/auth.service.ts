import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiResponse, UserAccount } from '../models/library.model';

const STORAGE_KEY = 'library_logged_in_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/user`;

  currentUser = signal<UserAccount | null>(this.loadStoredUser());

  private loadStoredUser(): UserAccount | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as UserAccount) : null;
    } catch {
      return null;
    }
  }

  login(userName: string, password: string): Observable<ApiResponse<UserAccount>> {
    return this.http
      .post<ApiResponse<UserAccount>>(`${this.base}/login`, { userName, password })
      .pipe(
        tap((res) => {
          if (res.success && res.data) {
            this.currentUser.set(res.data);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(res.data));
          }
        })
      );
  }

  register(body: {
    userName: string;
    password: string;
    isActive: boolean;
  }): Observable<ApiResponse<UserAccount>> {
    return this.http.post<ApiResponse<UserAccount>>(`${this.base}/register`, body);
  }

  getAll(): Observable<ApiResponse<UserAccount[]>> {
    return this.http.get<ApiResponse<UserAccount[]>>(`${this.base}/getAll`);
  }

  update(body: {
    userId: number;
    userName?: string;
    password?: string;
    isActive?: boolean;
  }): Observable<ApiResponse<UserAccount>> {
    return this.http.patch<ApiResponse<UserAccount>>(`${this.base}/update`, body);
  }

  logout(): void {
    this.currentUser.set(null);
    localStorage.removeItem(STORAGE_KEY);
  }
}
