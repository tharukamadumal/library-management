import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './guards/auth.guard';
import { AddBook } from './pages/add-book/add-book';
import { AddMember } from './pages/add-member/add-member';
import { BorrowBook } from './pages/borrow-book/borrow-book';
import { EditBook } from './pages/edit-book/edit-book';
import { EditMember } from './pages/edit-member/edit-member';
import { Home } from './pages/home/home';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { ReturnBook } from './pages/return-book/return-book';
import { ViewBooks } from './pages/view-books/view-books';
import { ViewBorrowRecords } from './pages/view-borrow-records/view-borrow-records';
import { ViewMembers } from './pages/view-members/view-members';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login, canActivate: [guestGuard] },
  {
    path: '',
    canActivate: [authGuard],
    children: [
      { path: 'home', component: Home },
      { path: 'register', component: Register },
      { path: 'users', component: Register },
      { path: 'add-book', component: AddBook },
      { path: 'edit-book', component: EditBook },
      { path: 'books', component: ViewBooks },
      { path: 'add-member', component: AddMember },
      { path: 'edit-member', component: EditMember },
      { path: 'members', component: ViewMembers },
      { path: 'borrow-book', component: BorrowBook },
      { path: 'return-book', component: ReturnBook },
      { path: 'borrow-records', component: ViewBorrowRecords },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
