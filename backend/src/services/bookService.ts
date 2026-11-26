// SERVICE: Books business logic & parameterized SQL queries.
import { pool } from '../database/db';
import { BadRequestError, ConflictError, NotFoundError } from '../models/AppError';
import { Book, BookRow } from '../models/Book';

export interface BookFilterOptions {
  search?: string;
  category?: string;
  isAvailable?: boolean;
}

export class BookService {
  async getAll(filters: BookFilterOptions = {}): Promise<Book[]> {
    const conditions: string[] = [];
    const values: unknown[] = [];

    if (filters.search && filters.search.trim() !== '') {
      values.push(`%${filters.search.trim()}%`);
      const idx = values.length;
      conditions.push(
        `(book_name ILIKE $${idx} OR book_author ILIKE $${idx} OR isbn ILIKE $${idx})`
      );
    }

    if (
      filters.category &&
      filters.category.trim() !== '' &&
      filters.category.trim().toLowerCase() !== 'all'
    ) {
      values.push(filters.category.trim());
      conditions.push(`LOWER(category) = LOWER($${values.length})`);
    }

    if (filters.isAvailable !== undefined) {
      values.push(filters.isAvailable);
      conditions.push(`is_available = $${values.length}`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await pool.query<BookRow>(
      `SELECT * FROM books ${whereClause} ORDER BY book_id`,
      values
    );
    return result.rows.map(Book.fromRow);
  }

  async getById(id: number): Promise<Book> {
    const result = await pool.query<BookRow>('SELECT * FROM books WHERE book_id = $1', [id]);
    if (result.rows.length === 0) {
      throw new NotFoundError(`Book with id ${id} not found`);
    }
    return Book.fromRow(result.rows[0]);
  }

  async getByIsbn(isbn: string): Promise<Book> {
    const result = await pool.query<BookRow>('SELECT * FROM books WHERE isbn = $1', [isbn.trim()]);
    if (result.rows.length === 0) {
      throw new NotFoundError(`Book with ISBN ${isbn} not found`);
    }
    return Book.fromRow(result.rows[0]);
  }

  async create(
    bookName: string,
    bookAuthor: string,
    category: string,
    isbn: string,
    isAvailable = true
  ): Promise<Book> {
    const dup = await pool.query('SELECT 1 FROM books WHERE isbn = $1', [isbn]);
    if (dup.rows.length > 0) {
      throw new ConflictError('Book with this ISBN already exists');
    }

    const result = await pool.query<BookRow>(
      `INSERT INTO books (book_name, book_author, category, isbn, is_available)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [bookName, bookAuthor, category, isbn, isAvailable]
    );
    return Book.fromRow(result.rows[0]);
  }

  async update(
    id: number,
    changes: {
      bookName?: string;
      bookAuthor?: string;
      category?: string;
      isbn?: string;
      isAvailable?: boolean;
    }
  ): Promise<Book> {
    if (changes.isbn !== undefined) {
      const dup = await pool.query('SELECT 1 FROM books WHERE isbn = $1 AND book_id <> $2', [
        changes.isbn,
        id,
      ]);
      if (dup.rows.length > 0) {
        throw new ConflictError('Book with this ISBN already exists');
      }
    }

    const columns: Record<string, unknown> = {
      book_name: changes.bookName,
      book_author: changes.bookAuthor,
      category: changes.category,
      isbn: changes.isbn,
      is_available: changes.isAvailable,
    };

    const setParts: string[] = [];
    const values: unknown[] = [];

    for (const [column, value] of Object.entries(columns)) {
      if (value !== undefined) {
        values.push(value);
        setParts.push(`${column} = $${values.length}`);
      }
    }

    if (setParts.length === 0) {
      throw new BadRequestError('Provide at least one field to update');
    }

    values.push(id);
    const result = await pool.query<BookRow>(
      `UPDATE books SET ${setParts.join(', ')} WHERE book_id = $${values.length} RETURNING *`,
      values
    );
    if (result.rows.length === 0) {
      throw new NotFoundError(`Book with id ${id} not found`);
    }
    return Book.fromRow(result.rows[0]);
  }

  async delete(id: number): Promise<void> {
    const existing = await pool.query<BookRow>('SELECT * FROM books WHERE book_id = $1', [id]);
    if (existing.rows.length === 0) {
      throw new NotFoundError(`Book with id ${id} not found`);
    }

    const activeBorrow = await pool.query(
      'SELECT 1 FROM borrow_records WHERE book_id = $1 AND is_returned = FALSE',
      [id]
    );
    if (!existing.rows[0].is_available || activeBorrow.rows.length > 0) {
      throw new ConflictError('Cannot delete a book that is currently borrowed');
    }

    await pool.query('DELETE FROM books WHERE book_id = $1', [id]);
  }
}

export const bookService = new BookService();
