// Frontend TypeScript models matching the backend JSON responses.

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface UserAccount {
  userId: number;
  userName: string;
  isActive: boolean;
  createdOn: string;
}

export interface DashboardSummary {
  totalBooks: number;
  availableBooks: number;
  activeMembers: number;
  currentlyBorrowedBooks: number;
  overdueBooks: number;
  totalMembers: number;
  totalUsers: number;
}

export const BOOK_CATEGORIES = ['Fiction', 'Science', 'History', 'IT', 'Biography'] as const;
export type BookCategory = (typeof BOOK_CATEGORIES)[number];

export interface Book {
  bookId: number;
  bookName: string;
  bookAuthor: string;
  category: string;
  isbn: string;
  isAvailable: boolean;
  createdOn: string;
}

export interface Member {
  memberId: number;
  firstName: string;
  lastName: string;
  fullName?: string;
  mobileNumber: string;
  isActive: boolean;
  createdOn: string;
}

export type BorrowStatus = 'Borrowed' | 'Returned' | 'Overdue';

export interface BorrowRecord {
  borrowId: number;
  bookId: number;
  bookName: string;
  isbn: string;
  memberId: number;
  memberName: string;
  borrowedOn: string;
  dueDate: string;
  returnDate: string | null;
  isReturned: boolean;
  status: BorrowStatus;
}
