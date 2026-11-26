import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MemberService } from '../../services/member.service';
import { Alert } from '../../shared/alert';
import { errorMessage } from '../../shared/error-message';

@Component({
  selector: 'app-add-member',
  imports: [FormsModule, RouterLink, RouterLinkActive, Alert],
  templateUrl: './add-member.html',
})
export class AddMember {
  private memberService = inject(MemberService);

  firstName = '';
  lastName = '';
  mobileNumber = '';
  isActive = true;

  saving = signal(false);
  message = signal('');
  isError = signal(false);

  submit(form: NgForm): void {
    if (form.invalid) return;
    this.saving.set(true);
    this.memberService
      .save({
        firstName: this.firstName,
        lastName: this.lastName,
        mobileNumber: this.mobileNumber,
        isActive: this.isActive,
      })
      .subscribe({
        next: (res) => {
          this.saving.set(false);
          this.isError.set(false);
          this.message.set(`Member saved with ID ${res.data.memberId}`);
          form.resetForm({ isActive: true });
        },
        error: (err: HttpErrorResponse) => {
          this.saving.set(false);
          this.isError.set(true);
          this.message.set(errorMessage(err));
        },
      });
  }
}
