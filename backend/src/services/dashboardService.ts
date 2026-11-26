// SERVICE: Dashboard summary counts using SQL COUNT queries.
import { pool } from '../database/db';

export interface DashboardSummary {
  totalBooks: number;
  availableBooks: number;
  activeMembers: number;
  currentlyBorrowedBooks: number;
  overdueBooks: number;
  totalMembers: number;
  totalUsers: number;
}

export class DashboardService {
  async getSummary(): Promise<DashboardSummary> {
    const result = await pool.query<{
      total_books: number;
      available_books: number;
      active_members: number;
      currently_borrowed_books: number;
      overdue_books: number;
      total_members: number;
      total_users: number;
    }>(`
      SELECT
        (SELECT COUNT(*)::int FROM books)                                            AS total_books,
        (SELECT COUNT(*)::int FROM books WHERE is_available = TRUE)                  AS available_books,
        (SELECT COUNT(*)::int FROM members WHERE is_active = TRUE)                   AS active_members,
        (SELECT COUNT(*)::int FROM borrow_records WHERE is_returned = FALSE)         AS currently_borrowed_books,
        (SELECT COUNT(*)::int FROM borrow_records
         WHERE is_returned = FALSE AND due_date < CURRENT_DATE)                      AS overdue_books,
        (SELECT COUNT(*)::int FROM members)                                          AS total_members,
        (SELECT COUNT(*)::int FROM user_accounts)                                    AS total_users
    `);

    const row = result.rows[0];
    return {
      totalBooks: row.total_books,
      availableBooks: row.available_books,
      activeMembers: row.active_members,
      currentlyBorrowedBooks: row.currently_borrowed_books,
      overdueBooks: row.overdue_books,
      totalMembers: row.total_members,
      totalUsers: row.total_users,
    };
  }
}

export const dashboardService = new DashboardService();
