// MODEL: Books (books table)

export const BOOK_CATEGORIES = ['Fiction', 'Science', 'History', 'IT', 'Biography'] as const;
export type BookCategory = (typeof BOOK_CATEGORIES)[number];

export interface BookRow {
  book_id: number;
  book_name: string;
  book_author: string;
  category: string;
  isbn: string;
  is_available: boolean;
  created_on: Date;
}

export class Book {
  constructor(
    public bookId: number,
    public bookName: string,
    public bookAuthor: string,
    public category: string,
    public isbn: string,
    public isAvailable: boolean,
    public createdOn: Date
  ) {}

  static fromRow(row: BookRow): Book {
    return new Book(
      row.book_id,
      row.book_name,
      row.book_author,
      row.category,
      row.isbn,
      row.is_available,
      row.created_on
    );
  }
}
