import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiResponse, Member } from '../models/library.model';

@Injectable({ providedIn: 'root' })
export class MemberService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/member`;

  getAll(filters?: { isActive?: string; search?: string }): Observable<ApiResponse<Member[]>> {
    let params = new HttpParams();
    if (filters?.isActive !== undefined && filters.isActive !== 'All' && filters.isActive !== '') {
      params = params.set('isActive', filters.isActive);
    }
    if (filters?.search && filters.search.trim() !== '') {
      params = params.set('search', filters.search.trim());
    }
    return this.http.get<ApiResponse<Member[]>>(`${this.base}/getAll`, { params });
  }

  getById(id: number): Observable<ApiResponse<Member>> {
    return this.http.get<ApiResponse<Member>>(`${this.base}/getMemberByID/${id}`);
  }

  save(body: {
    firstName: string;
    lastName: string;
    mobileNumber: string;
    isActive: boolean;
  }): Observable<ApiResponse<Member>> {
    return this.http.post<ApiResponse<Member>>(`${this.base}/save`, body);
  }

  update(body: {
    memberId: number;
    firstName?: string;
    lastName?: string;
    mobileNumber?: string;
    isActive?: boolean;
  }): Observable<ApiResponse<Member>> {
    return this.http.patch<ApiResponse<Member>>(`${this.base}/update`, body);
  }

  delete(id: number): Observable<ApiResponse<undefined>> {
    return this.http.delete<ApiResponse<undefined>>(`${this.base}/delete/${id}`);
  }
}
