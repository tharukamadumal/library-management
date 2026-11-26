import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { BorrowRecord } from '../../models/library.model';
import { BorrowService } from '../../services/borrow.service';
import { Alert } from '../../shared/alert';
import { errorMessage } from '../../shared/error-message';

@Component({
  selector: 'app-return-book',
  imports: [FormsModule, RouterLink, RouterLinkActive, DatePipe, Alert],
  templateUrl: './return-book.html',
})
export class ReturnBook implements OnInit {
  private borrowService = inject(BorrowService);

  searchType: 'borrowId' | 'bookId' = 'borrowId';
  searchId: number | null = null;

  selectedRecord = signal<BorrowRecord | null>(null);
  activeBorrows = signal<BorrowRecord[]>([]);
  loadingList = signal(true);
  returning = signal(false);
  message = signal('');
  isError = signal(false);

  ngOnInit(): void {
    this.loadActiveBorrows();
  }

  private show(text: string, error: boolean): void {
    this.message.set(text);
    this.isError.set(error);
  }

  loadActiveBorrows(): void {
    this.loadingList.set(true);
    this.borrowService.getAll({ status: 'borrowed' }).subscribe({
      next: (res) => {
        this.activeBorrows.set(res.data);
        this.loadingList.set(false);
      },
      error: () => {
        this.loadingList.set(false);
      },
    });
  }

  search(): void {
    this.selectedRecord.set(null);
    if (!this.searchId || this.searchId < 1) {
      this.show('Enter a valid ID to search', true);
      return;
    }

    if (this.searchType === 'borrowId') {
      this.borrowService.getById(this.searchId).subscribe({
        next: (res) => {
          this.selectedRecord.set(res.data);
          this.show('Borrow record loaded', false);
        },
        error: (err: HttpErrorResponse) => this.show(errorMessage(err), true),
      });
    } else {
      this.borrowService.getActiveByBookId(this.searchId).subscribe({
        next: (res) => {
          this.selectedRecord.set(res.data);
          this.show('Active borrow record loaded for Book ID ' + this.searchId, false);
        },
        error: (err: HttpErrorResponse) => this.show(errorMessage(err), true),
      });
    }
  }

  selectFromTable(record: BorrowRecord): void {
    this.selectedRecord.set(record);
    this.searchType = 'borrowId';
    this.searchId = record.borrowId;
    this.show(`Selected Borrow ID #${record.borrowId} ("${record.bookName}")`, false);
  }

  confirmReturn(): void {
    const rec = this.selectedRecord();
    if (!rec) return;
    this.returning.set(true);

    this.borrowService.returnBook({ borrowId: rec.borrowId }).subscribe({
      next: (res) => {
        this.returning.set(false);
        this.selectedRecord.set(res.data);
        this.show(`Book "${res.data.bookName}" returned successfully!`, false);
        this.loadActiveBorrows();
      },
      error: (err: HttpErrorResponse) => {
        this.returning.set(false);
        this.show(errorMessage(err), true);
      },
    });
  }
}
