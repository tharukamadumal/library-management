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
  selector: 'app-view-borrow-records',
  imports: [FormsModule, RouterLink, RouterLinkActive, DatePipe, Alert],
  templateUrl: './view-borrow-records.html',
})
export class ViewBorrowRecords implements OnInit {
  private borrowService = inject(BorrowService);

  selectedStatus = 'all';
  records = signal<BorrowRecord[]>([]);
  loading = signal(true);
  error = signal('');

  ngOnInit(): void {
    this.loadRecords();
  }

  setFilter(status: string): void {
    this.selectedStatus = status;
    this.loadRecords();
  }

  loadRecords(): void {
    this.loading.set(true);
    this.error.set('');
    this.borrowService.getAll({ status: this.selectedStatus }).subscribe({
      next: (res) => {
        this.records.set(res.data);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(errorMessage(err));
        this.loading.set(false);
      },
    });
  }
}
