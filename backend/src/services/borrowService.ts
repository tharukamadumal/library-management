// SERVICE: BorrowRecords business logic & transactional auto-sync with books.is_available.
import { pool } from '../database/db';
import { BadRequestError, ConflictError, NotFoundError } from '../models/AppError';
import { BookRow } from '../models/Book';
import { BorrowRecord, BorrowRecordRow } from '../models/BorrowRecord';
import { MemberRow } from '../models/Member';

export interface BorrowFilterOptions {
  status?: string;
  bookId?: number;
  memberId?: number;
}

const BASE_SELECT = `
  SELECT
    br.borrow_id,
    br.book_id,
    b.book_name,
    b.book_author,
    b.isbn,
    br.member_id,
    m.first_name,
    m.last_name,
    m.mobile_number,
    br.borrowed_on,
    br.due_date,
    br.return_date,
    br.is_returned,
    CASE
      WHEN br.is_returned = TRUE THEN 'Returned'
      WHEN br.due_date < CURRENT_DATE THEN 'Overdue'
      ELSE 'Borrowed'
    END AS status
  FROM borrow_records br
  JOIN books b ON b.book_id = br.book_id
  JOIN members m ON m.member_id = br.member_id
`;

export class BorrowService {
  async getAll(filters: BorrowFilterOptions = {}): Promise<BorrowRecord[]> {
    const conditions: string[] = [];
    const values: unknown[] = [];

    if (filters.status && filters.status.trim() !== '') {
      const normalized = filters.status.trim().toLowerCase();
      if (normalized === 'borrowed' || normalized === 'currently borrowed' || normalized === 'currently_borrowed') {
        conditions.push('br.is_returned = FALSE');
      } else if (normalized === 'returned') {
        conditions.push('br.is_returned = TRUE');
      } else if (normalized === 'overdue') {
        conditions.push('(br.is_returned = FALSE AND br.due_date < CURRENT_DATE)');
      } else if (normalized !== 'all') {
        throw new BadRequestError('status filter must be one of: all, borrowed, returned, overdue');
      }
    }

    if (filters.bookId !== undefined) {
      values.push(filters.bookId);
      conditions.push(`br.book_id = $${values.length}`);
    }

    if (filters.memberId !== undefined) {
      values.push(filters.memberId);
      conditions.push(`br.member_id = $${values.length}`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await pool.query<BorrowRecordRow>(
      `${BASE_SELECT} ${whereClause} ORDER BY br.borrow_id`,
      values
    );
    return result.rows.map(BorrowRecord.fromRow);
  }

  async getById(borrowId: number): Promise<BorrowRecord> {
    const result = await pool.query<BorrowRecordRow>(
      `${BASE_SELECT} WHERE br.borrow_id = $1`,
      [borrowId]
    );
    if (result.rows.length === 0) {
      throw new NotFoundError(`Borrow record with id ${borrowId} not found`);
    }
    return BorrowRecord.fromRow(result.rows[0]);
  }

  async getActiveByBookId(bookId: number): Promise<BorrowRecord> {
    const result = await pool.query<BorrowRecordRow>(
      `${BASE_SELECT} WHERE br.book_id = $1 AND br.is_returned = FALSE ORDER BY br.borrow_id DESC LIMIT 1`,
      [bookId]
    );
    if (result.rows.length === 0) {
      throw new NotFoundError(`No active borrow record found for book id ${bookId}`);
    }
    return BorrowRecord.fromRow(result.rows[0]);
  }

  // Business Rules:
  // 1. Cannot borrow an unavailable book -> 409 Conflict ("Book is currently not available")
  // 2. Cannot borrow if member is inactive -> 400 Bad Request ("Inactive member cannot borrow books")
  // 3. Auto-sync: insert into borrow_records AND update books.is_available = false inside a transaction.
  async borrowBook(bookId: number, memberId: number, dueDate: string): Promise<BorrowRecord> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const memberRes = await client.query<MemberRow>(
        'SELECT * FROM members WHERE member_id = $1 FOR UPDATE',
        [memberId]
      );
      if (memberRes.rows.length === 0) {
        throw new NotFoundError(`Member with id ${memberId} not found`);
      }
      if (!memberRes.rows[0].is_active) {
        throw new BadRequestError('Inactive member cannot borrow books');
      }

      const bookRes = await client.query<BookRow>(
        'SELECT * FROM books WHERE book_id = $1 FOR UPDATE',
        [bookId]
      );
      if (bookRes.rows.length === 0) {
        throw new NotFoundError(`Book with id ${bookId} not found`);
      }
      if (!bookRes.rows[0].is_available) {
        throw new ConflictError('Book is currently not available');
      }

      const insertRes = await client.query<{ borrow_id: number }>(
        `INSERT INTO borrow_records (book_id, member_id, due_date, is_returned)
         VALUES ($1, $2, $3, FALSE)
         RETURNING borrow_id`,
        [bookId, memberId, dueDate]
      );

      await client.query('UPDATE books SET is_available = FALSE WHERE book_id = $1', [bookId]);

      await client.query('COMMIT');
      return await this.getById(insertRes.rows[0].borrow_id);
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  // Business Rule 3: Returning a book sets is_returned = true, return_date = NOW(), and flips books.is_available = true.
  async returnBook(params: { borrowId?: number; bookId?: number }): Promise<BorrowRecord> {
    if (params.borrowId === undefined && params.bookId === undefined) {
      throw new BadRequestError('Provide borrowId or bookId to return a book');
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      let record: BorrowRecordRow;
      if (params.borrowId !== undefined) {
        const res = await client.query<BorrowRecordRow>(
          'SELECT * FROM borrow_records WHERE borrow_id = $1 FOR UPDATE',
          [params.borrowId]
        );
        if (res.rows.length === 0) {
          throw new NotFoundError(`Borrow record with id ${params.borrowId} not found`);
        }
        record = res.rows[0];
        if (record.is_returned) {
          throw new BadRequestError('Book has already been returned');
        }
      } else {
        const res = await client.query<BorrowRecordRow>(
          'SELECT * FROM borrow_records WHERE book_id = $1 AND is_returned = FALSE ORDER BY borrow_id DESC LIMIT 1 FOR UPDATE',
          [params.bookId]
        );
        if (res.rows.length === 0) {
          throw new NotFoundError(`No active borrow record found for book id ${params.bookId}`);
        }
        record = res.rows[0];
      }

      await client.query(
        'UPDATE borrow_records SET is_returned = TRUE, return_date = NOW() WHERE borrow_id = $1',
        [record.borrow_id]
      );

      await client.query('UPDATE books SET is_available = TRUE WHERE book_id = $1', [
        record.book_id,
      ]);

      await client.query('COMMIT');
      return await this.getById(record.borrow_id);
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }
}

export const borrowService = new BorrowService();
