import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiResponse, Book } from '../models/library.model';

@Injectable({ providedIn: 'root' })
export class BookService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/book`;

  getAll(filters?: {
    search?: string;
    category?: string;
    isAvailable?: string;
  }): Observable<ApiResponse<Book[]>> {
    let params = new HttpParams();
    if (filters?.search && filters.search.trim() !== '') {
      params = params.set('search', filters.search.trim());
    }
    if (filters?.category && filters.category !== 'All' && filters.category.trim() !== '') {
      params = params.set('category', filters.category.trim());
    }
    if (
      filters?.isAvailable !== undefined &&
      filters.isAvailable !== 'All' &&
      filters.isAvailable !== ''
    ) {
      params = params.set('isAvailable', filters.isAvailable);
    }
    return this.http.get<ApiResponse<Book[]>>(`${this.base}/getAll`, { params });
  }

  getById(id: number): Observable<ApiResponse<Book>> {
    return this.http.get<ApiResponse<Book>>(`${this.base}/getBookByID/${id}`);
  }

  getByIsbn(isbn: string): Observable<ApiResponse<Book>> {
    return this.http.get<ApiResponse<Book>>(`${this.base}/getByIsbn/${encodeURIComponent(isbn)}`);
  }

  save(body: {
    bookName: string;
    bookAuthor: string;
    category: string;
    isbn: string;
    isAvailable: boolean;
  }): Observable<ApiResponse<Book>> {
    return this.http.post<ApiResponse<Book>>(`${this.base}/save`, body);
  }

  update(body: {
    bookId: number;
    bookName?: string;
    bookAuthor?: string;
    category?: string;
    isbn?: string;
    isAvailable?: boolean;
  }): Observable<ApiResponse<Book>> {
    return this.http.patch<ApiResponse<Book>>(`${this.base}/update`, body);
  }

  delete(id: number): Observable<ApiResponse<undefined>> {
    return this.http.delete<ApiResponse<undefined>>(`${this.base}/delete/${id}`);
  }
}
