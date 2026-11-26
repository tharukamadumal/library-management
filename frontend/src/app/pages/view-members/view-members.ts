import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Member } from '../../models/library.model';
import { MemberService } from '../../services/member.service';
import { Alert } from '../../shared/alert';
import { errorMessage } from '../../shared/error-message';

@Component({
  selector: 'app-view-members',
  imports: [FormsModule, RouterLink, RouterLinkActive, DatePipe, Alert],
  templateUrl: './view-members.html',
})
export class ViewMembers implements OnInit {
  private memberService = inject(MemberService);

  searchText = '';
  selectedStatus = 'All';

  members = signal<Member[]>([]);
  loading = signal(true);
  error = signal('');

  ngOnInit(): void {
    this.loadMembers();
  }

  loadMembers(): void {
    this.loading.set(true);
    this.error.set('');
    this.memberService
      .getAll({
        isActive: this.selectedStatus,
        search: this.searchText,
      })
      .subscribe({
        next: (res) => {
          this.members.set(res.data);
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
    this.selectedStatus = 'All';
    this.loadMembers();
  }
}
