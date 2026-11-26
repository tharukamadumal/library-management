import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { UserAccount } from '../../models/library.model';
import { AuthService } from '../../services/auth.service';
import { Alert } from '../../shared/alert';
import { errorMessage } from '../../shared/error-message';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink, DatePipe, Alert],
  templateUrl: './register.html',
})
export class Register implements OnInit {
  private authService = inject(AuthService);

  userName = '';
  password = '';
  confirmPassword = '';
  isActive = true;

  saving = signal(false);
  message = signal('');
  isError = signal(false);

  users = signal<UserAccount[]>([]);
  loadingUsers = signal(true);

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loadingUsers.set(true);
    this.authService.getAll().subscribe({
      next: (res) => {
        this.users.set(res.data);
        this.loadingUsers.set(false);
      },
      error: () => {
        this.loadingUsers.set(false);
      },
    });
  }

  submit(form: NgForm): void {
    if (form.invalid) return;
    if (this.password !== this.confirmPassword) {
      this.isError.set(true);
      this.message.set('Passwords do not match');
      return;
    }

    this.saving.set(true);
    this.authService
      .register({
        userName: this.userName,
        password: this.password,
        isActive: this.isActive,
      })
      .subscribe({
        next: (res) => {
          this.saving.set(false);
          this.isError.set(false);
          this.message.set(`User "${res.data.userName}" registered with ID ${res.data.userId}`);
          form.resetForm({ isActive: true });
          this.loadUsers();
        },
        error: (err: HttpErrorResponse) => {
          this.saving.set(false);
          this.isError.set(true);
          this.message.set(errorMessage(err));
        },
      });
  }

  toggleUserActive(user: UserAccount): void {
    this.authService
      .update({ userId: user.userId, isActive: !user.isActive })
      .subscribe({
        next: () => {
          this.isError.set(false);
          this.message.set(
            `User "${user.userName}" marked as ${!user.isActive ? 'Active' : 'Inactive'}`
          );
          this.loadUsers();
        },
        error: (err: HttpErrorResponse) => {
          this.isError.set(true);
          this.message.set(errorMessage(err));
        },
      });
  }
}
