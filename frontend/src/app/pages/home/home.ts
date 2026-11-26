import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DashboardSummary } from '../../models/library.model';
import { AuthService } from '../../services/auth.service';
import { DashboardService } from '../../services/dashboard.service';
import { Alert } from '../../shared/alert';
import { errorMessage } from '../../shared/error-message';

interface NavCard {
  title: string;
  subtitle: string;
  icon: string;
  accent: string;
  link: string;
  subLinks?: { label: string; link: string }[];
}

@Component({
  selector: 'app-home',
  imports: [RouterLink, Alert],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  private dashboardService = inject(DashboardService);
  authService = inject(AuthService);

  summary = signal<DashboardSummary>({
    totalBooks: 0,
    availableBooks: 0,
    activeMembers: 0,
    currentlyBorrowedBooks: 0,
    overdueBooks: 0,
    totalMembers: 0,
    totalUsers: 0,
  });

  // Animated display numbers using requestAnimationFrame
  animatedSummary = signal<DashboardSummary>({
    totalBooks: 0,
    availableBooks: 0,
    activeMembers: 0,
    currentlyBorrowedBooks: 0,
    overdueBooks: 0,
    totalMembers: 0,
    totalUsers: 0,
  });

  loading = signal(true);
  error = signal('');

  cards: NavCard[] = [
    {
      title: 'Manage Books',
      subtitle: 'Add, edit, view, and filter library books',
      icon: '📘',
      accent: 'blue',
      link: '/books',
      subLinks: [
        { label: '+ Add Book', link: '/add-book' },
        { label: 'Edit Book', link: '/edit-book' },
        { label: 'View Books', link: '/books' },
      ],
    },
    {
      title: 'Manage Members',
      subtitle: 'Add, edit, and view library members',
      icon: '👥',
      accent: 'purple',
      link: '/members',
      subLinks: [
        { label: '+ Add Member', link: '/add-member' },
        { label: 'Edit Member', link: '/edit-member' },
        { label: 'View Members', link: '/members' },
      ],
    },
    {
      title: 'Borrow a Book',
      subtitle: 'Issue an available book to an active member',
      icon: '📤',
      accent: 'emerald',
      link: '/borrow-book',
    },
    {
      title: 'Return a Book',
      subtitle: 'Process book return and restore availability',
      icon: '📥',
      accent: 'amber',
      link: '/return-book',
    },
    {
      title: 'Borrow History & Overdue Records',
      subtitle: 'View all lending records, returns, and overdue items',
      icon: '📋',
      accent: 'rose',
      link: '/borrow-records',
    },
    {
      title: 'User Accounts',
      subtitle: 'Add and view system user accounts',
      icon: '🔐',
      accent: 'indigo',
      link: '/register',
      subLinks: [{ label: 'Manage Users', link: '/register' }],
    },
  ];

  ngOnInit(): void {
    this.dashboardService.getSummary().subscribe({
      next: (res) => {
        this.summary.set(res.data);
        this.loading.set(false);
        this.runCounterAnimation(res.data);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(errorMessage(err));
        this.loading.set(false);
      },
    });
  }

  // Smooth JS counter animation using requestAnimationFrame + easeOutCubic
  private runCounterAnimation(target: DashboardSummary): void {
    const duration = 650;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);

      this.animatedSummary.set({
        totalBooks: Math.round(target.totalBooks * ease),
        availableBooks: Math.round(target.availableBooks * ease),
        activeMembers: Math.round(target.activeMembers * ease),
        currentlyBorrowedBooks: Math.round(target.currentlyBorrowedBooks * ease),
        overdueBooks: Math.round(target.overdueBooks * ease),
        totalMembers: Math.round(target.totalMembers * ease),
        totalUsers: Math.round(target.totalUsers * ease),
      });

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        this.animatedSummary.set(target);
      }
    };

    requestAnimationFrame(step);
  }

  // Interactive 3D perspective tilt + cursor spotlight effect on navigation cards
  onCardMouseMove(event: MouseEvent): void {
    const el = event.currentTarget as HTMLElement;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -4.5;
    const rotateY = ((x - centerX) / centerX) * 4.5;

    el.style.setProperty('--mouse-x', `${x}px`);
    el.style.setProperty('--mouse-y', `${y}px`);
    el.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
  }

  onCardMouseLeave(event: MouseEvent): void {
    const el = event.currentTarget as HTMLElement;
    if (!el) return;
    el.style.transform = '';
  }
}
