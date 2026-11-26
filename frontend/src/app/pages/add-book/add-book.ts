import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { BOOK_CATEGORIES } from '../../models/library.model';
import { BookService } from '../../services/book.service';
import { Alert } from '../../shared/alert';
import { errorMessage } from '../../shared/error-message';

@Component({
  selector: 'app-add-book',
  imports: [FormsModule, RouterLink, RouterLinkActive, Alert],
  templateUrl: './add-book.html',
})
export class AddBook {
  private bookService = inject(BookService);

  categories = BOOK_CATEGORIES;
  bookName = '';
  bookAuthor = '';
  category = 'Fiction';
  isbn = '';
  isAvailable = true;

  saving = signal(false);
  message = signal('');
  isError = signal(false);

  submit(form: NgForm): void {
    if (form.invalid) return;
    this.saving.set(true);
    this.bookService
      .save({
        bookName: this.bookName,
        bookAuthor: this.bookAuthor,
        category: this.category,
        isbn: this.isbn,
        isAvailable: this.isAvailable,
      })
      .subscribe({
        next: (res) => {
          this.saving.set(false);
          this.isError.set(false);
          this.message.set(`Book saved with ID ${res.data.bookId}`);
          form.resetForm({ category: 'Fiction', isAvailable: true });
        },
        error: (err: HttpErrorResponse) => {
          this.saving.set(false);
          this.isError.set(true);
          this.message.set(errorMessage(err));
        },
      });
  }
}
