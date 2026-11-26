import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  authService = inject(AuthService);
  private router = inject(Router);

  isDark = signal(false);

  ngOnInit(): void {
    const savedTheme = localStorage.getItem('library_theme');
    if (savedTheme === 'dark') {
      this.isDark.set(true);
      document.body.classList.add('dark-theme');
    }
  }

  toggleTheme(): void {
    const nextDark = !this.isDark();
    this.isDark.set(nextDark);
    document.body.classList.toggle('dark-theme', nextDark);
    localStorage.setItem('library_theme', nextDark ? 'dark' : 'light');
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
