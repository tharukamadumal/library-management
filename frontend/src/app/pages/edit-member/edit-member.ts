import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router';
import { Member } from '../../models/library.model';
import { MemberService } from '../../services/member.service';
import { Alert } from '../../shared/alert';
import { errorMessage } from '../../shared/error-message';

@Component({
  selector: 'app-edit-member',
  imports: [FormsModule, RouterLink, RouterLinkActive, Alert],
  templateUrl: './edit-member.html',
})
export class EditMember implements OnInit {
  private memberService = inject(MemberService);
  private route = inject(ActivatedRoute);

  searchId: number | null = null;
  member = signal<Member | null>(null);
  message = signal('');
  isError = signal(false);

  ngOnInit(): void {
    const idParam = this.route.snapshot.queryParamMap.get('id');
    if (idParam && /^[1-9]\d*$/.test(idParam)) {
      this.searchId = Number(idParam);
      this.search();
    }
  }

  private show(text: string, error: boolean): void {
    this.message.set(text);
    this.isError.set(error);
  }

  search(): void {
    this.member.set(null);
    if (!this.searchId || this.searchId < 1) {
      this.show('Enter a valid Member ID', true);
      return;
    }

    this.memberService.getById(this.searchId).subscribe({
      next: (res) => {
        this.member.set({ ...res.data });
        this.show('Member found', false);
      },
      error: (err: HttpErrorResponse) => this.show(errorMessage(err), true),
    });
  }

  save(form: NgForm): void {
    const current = this.member();
    if (form.invalid || !current) return;
    this.memberService
      .update({
        memberId: current.memberId,
        firstName: current.firstName,
        lastName: current.lastName,
        mobileNumber: current.mobileNumber,
        isActive: current.isActive,
      })
      .subscribe({
        next: (res) => {
          this.member.set({ ...res.data });
          this.show('Member updated successfully', false);
        },
        error: (err: HttpErrorResponse) => this.show(errorMessage(err), true),
      });
  }
}
