import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Book, Member } from '../../models/library.model';
import { BookService } from '../../services/book.service';
import { BorrowService } from '../../services/borrow.service';
import { MemberService } from '../../services/member.service';
import { Alert } from '../../shared/alert';
import { errorMessage } from '../../shared/error-message';

@Component({
  selector: 'app-borrow-book',
  imports: [FormsModule, RouterLink, RouterLinkActive, Alert],
  templateUrl: './borrow-book.html',
})
export class BorrowBook implements OnInit {
  private bookService = inject(BookService);
  private memberService = inject(MemberService);
  private borrowService = inject(BorrowService);

  activeMembers = signal<Member[]>([]);
  availableBooks = signal<Book[]>([]);

  memberId: number | null = null;
  bookId: number | null = null;
  dueDate = this.defaultDueDate();

  saving = signal(false);
  message = signal('');
  isError = signal(false);

  ngOnInit(): void {
    this.loadOptions();
  }

  defaultDueDate(): string {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  loadOptions(): void {
    this.memberService.getAll({ isActive: 'true' }).subscribe({
      next: (res) => this.activeMembers.set(res.data),
    });
    this.bookService.getAll({ isAvailable: 'true' }).subscribe({
      next: (res) => this.availableBooks.set(res.data),
    });
  }

  onMemberSelectChange(val: string): void {
    this.memberId = val ? Number(val) : null;
  }

  onBookSelectChange(val: string): void {
    this.bookId = val ? Number(val) : null;
  }

  submit(form: NgForm): void {
    if (form.invalid || !this.memberId || !this.bookId) return;
    this.saving.set(true);
    this.borrowService
      .borrowBook({
        bookId: Number(this.bookId),
        memberId: Number(this.memberId),
        dueDate: this.dueDate,
      })
      .subscribe({
        next: (res) => {
          this.saving.set(false);
          this.isError.set(false);
          this.message.set(
            `Book "${res.data.bookName}" borrowed by ${res.data.memberName} (Borrow ID: ${res.data.borrowId})`
          );
          this.bookId = null;
          this.memberId = null;
          this.dueDate = this.defaultDueDate();
          this.loadOptions();
        },
        error: (err: HttpErrorResponse) => {
          this.saving.set(false);
          this.isError.set(true);
          this.message.set(errorMessage(err));
        },
      });
  }
}
