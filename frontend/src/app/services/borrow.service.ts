import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiResponse, BorrowRecord } from '../models/library.model';

@Injectable({ providedIn: 'root' })
export class BorrowService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/borrow`;

  getAll(filters?: { status?: string; bookId?: number; memberId?: number }): Observable<
    ApiResponse<BorrowRecord[]>
  > {
    let params = new HttpParams();
    if (filters?.status && filters.status !== 'all' && filters.status.trim() !== '') {
      params = params.set('status', filters.status.trim());
    }
    if (filters?.bookId !== undefined) {
      params = params.set('bookId', String(filters.bookId));
    }
    if (filters?.memberId !== undefined) {
      params = params.set('memberId', String(filters.memberId));
    }
    return this.http.get<ApiResponse<BorrowRecord[]>>(`${this.base}/getAll`, { params });
  }

  getById(id: number): Observable<ApiResponse<BorrowRecord>> {
    return this.http.get<ApiResponse<BorrowRecord>>(`${this.base}/getBorrowByID/${id}`);
  }

  getActiveByBookId(bookId: number): Observable<ApiResponse<BorrowRecord>> {
    return this.http.get<ApiResponse<BorrowRecord>>(`${this.base}/getByBookId/${bookId}`);
  }

  borrowBook(body: {
    bookId: number;
    memberId: number;
    dueDate: string;
  }): Observable<ApiResponse<BorrowRecord>> {
    return this.http.post<ApiResponse<BorrowRecord>>(`${this.base}/save`, body);
  }

  returnBook(body: {
    borrowId?: number;
    bookId?: number;
  }): Observable<ApiResponse<BorrowRecord>> {
    return this.http.patch<ApiResponse<BorrowRecord>>(`${this.base}/return`, body);
  }
}
