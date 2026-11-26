// MODEL: BorrowRecords (borrow_records table joined with books and members)

export type BorrowStatus = 'Borrowed' | 'Returned' | 'Overdue';

export interface BorrowRecordRow {
  borrow_id: number;
  book_id: number;
  book_name?: string;
  book_author?: string;
  isbn?: string;
  member_id: number;
  first_name?: string;
  last_name?: string;
  mobile_number?: string;
  borrowed_on: Date;
  due_date: string;
  return_date: Date | null;
  is_returned: boolean;
  status?: BorrowStatus;
}

export class BorrowRecord {
  constructor(
    public borrowId: number,
    public bookId: number,
    public bookName: string,
    public isbn: string,
    public memberId: number,
    public memberName: string,
    public borrowedOn: Date,
    public dueDate: string,
    public returnDate: Date | null,
    public isReturned: boolean,
    public status: BorrowStatus
  ) {}

  static computeStatus(isReturned: boolean, dueDate: string): BorrowStatus {
    if (isReturned) return 'Returned';
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const todayStr = `${yyyy}-${mm}-${dd}`;
    return dueDate < todayStr ? 'Overdue' : 'Borrowed';
  }

  static fromRow(row: BorrowRecordRow): BorrowRecord {
    const memberName = [row.first_name, row.last_name].filter(Boolean).join(' ').trim();
    const status = row.status ?? BorrowRecord.computeStatus(row.is_returned, String(row.due_date));
    return new BorrowRecord(
      row.borrow_id,
      row.book_id,
      row.book_name ?? '',
      row.isbn ?? '',
      row.member_id,
      memberName,
      row.borrowed_on,
      String(row.due_date),
      row.return_date,
      row.is_returned,
      status
    );
  }
}
