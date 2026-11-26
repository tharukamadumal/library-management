import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router';
import { BOOK_CATEGORIES, Book } from '../../models/library.model';
import { BookService } from '../../services/book.service';
import { Alert } from '../../shared/alert';
import { errorMessage } from '../../shared/error-message';

@Component({
  selector: 'app-edit-book',
  imports: [FormsModule, RouterLink, RouterLinkActive, Alert],
  templateUrl: './edit-book.html',
})
export class EditBook implements OnInit {
  private bookService = inject(BookService);
  private route = inject(ActivatedRoute);

  categories = BOOK_CATEGORIES;
  searchQuery = '';
  book = signal<Book | null>(null);
  message = signal('');
  isError = signal(false);

  ngOnInit(): void {
    const idParam = this.route.snapshot.queryParamMap.get('id');
    if (idParam) {
      this.searchQuery = idParam;
      this.search();
    }
  }

  private show(text: string, error: boolean): void {
    this.message.set(text);
    this.isError.set(error);
  }

  search(): void {
    this.book.set(null);
    const trimmed = String(this.searchQuery ?? '').trim();
    if (!trimmed) {
      this.show('Enter a valid Book ID or ISBN', true);
      return;
    }

    if (/^[1-9]\d{0,8}$/.test(trimmed)) {
      this.bookService.getById(Number(trimmed)).subscribe({
        next: (res) => {
          this.book.set({ ...res.data });
          this.show('Book found', false);
        },
        error: (err: HttpErrorResponse) => this.show(errorMessage(err), true),
      });
    } else {
      this.bookService.getByIsbn(trimmed).subscribe({
        next: (res) => {
          this.book.set({ ...res.data });
          this.show('Book found', false);
        },
        error: (err: HttpErrorResponse) => this.show(errorMessage(err), true),
      });
    }
  }

  save(form: NgForm): void {
    const current = this.book();
    if (form.invalid || !current) return;
    this.bookService
      .update({
        bookId: current.bookId,
        bookName: current.bookName,
        bookAuthor: current.bookAuthor,
        category: current.category,
        isbn: current.isbn,
        isAvailable: current.isAvailable,
      })
      .subscribe({
        next: (res) => {
          this.book.set({ ...res.data });
          this.show('Book updated successfully', false);
        },
        error: (err: HttpErrorResponse) => this.show(errorMessage(err), true),
      });
  }

  deleteBook(): void {
    const current = this.book();
    if (!current) return;
    if (!confirm(`Are you sure you want to delete "${current.bookName}" (ID ${current.bookId})?`)) {
      return;
    }

    this.bookService.delete(current.bookId).subscribe({
      next: () => {
        this.book.set(null);
        this.searchQuery = '';
        this.show('Book deleted successfully', false);
      },
      error: (err: HttpErrorResponse) => this.show(errorMessage(err), true),
    });
  }
}
