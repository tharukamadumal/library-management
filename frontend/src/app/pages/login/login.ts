import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { Alert } from '../../shared/alert';
import { errorMessage } from '../../shared/error-message';

@Component({
  selector: 'app-login',
  imports: [FormsModule, Alert],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private authService = inject(AuthService);
  private router = inject(Router);

  userName = '';
  password = '';
  showPassword = signal(false);
  loading = signal(false);
  message = signal('');
  isError = signal(false);
  shakeCard = signal(false);

  togglePassword(): void {
    this.showPassword.set(!this.showPassword());
  }

  fillDemo(user: string, pass: string): void {
    this.userName = user;
    this.password = pass;
    this.message.set('');
  }

  private triggerShake(): void {
    this.shakeCard.set(false);
    setTimeout(() => this.shakeCard.set(true), 10);
  }

  submit(form: NgForm): void {
    if (form.invalid) return;
    this.loading.set(true);
    this.message.set('');

    this.authService.login(this.userName, this.password).subscribe({
      next: () => {
        this.loading.set(false);
        this.isError.set(false);
        this.message.set('Login successful! Redirecting...');
        this.router.navigate(['/home']);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.isError.set(true);
        this.message.set(errorMessage(err));
        this.triggerShake();
      },
    });
  }
}
