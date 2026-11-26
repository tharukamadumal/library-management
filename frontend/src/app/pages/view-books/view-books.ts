import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { BOOK_CATEGORIES, Book } from '../../models/library.model';
import { BookService } from '../../services/book.service';
import { Alert } from '../../shared/alert';
import { errorMessage } from '../../shared/error-message';

@Component({
  selector: 'app-view-books',
  imports: [FormsModule, RouterLink, RouterLinkActive, DatePipe, Alert],
  templateUrl: './view-books.html',
})
export class ViewBooks implements OnInit {
  private bookService = inject(BookService);

  categories = BOOK_CATEGORIES;
  searchText = '';
  selectedCategory = 'All';
  selectedAvailability = 'All';

  books = signal<Book[]>([]);
  loading = signal(true);
  error = signal('');

  ngOnInit(): void {
    this.loadBooks();
  }

  loadBooks(): void {
    this.loading.set(true);
    this.error.set('');
    this.bookService
      .getAll({
        search: this.searchText,
        category: this.selectedCategory,
        isAvailable: this.selectedAvailability,
      })
      .subscribe({
        next: (res) => {
          this.books.set(res.data);
          this.loading.set(false);
        },
        error: (err: HttpErrorResponse) => {
          this.error.set(errorMessage(err));
          this.loading.set(false);
        },
      });
  }

  resetFilters(): void {
    this.searchText = '';
    this.selectedCategory = 'All';
    this.selectedAvailability = 'All';
    this.loadBooks();
  }
}
