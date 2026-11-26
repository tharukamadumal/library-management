-- Step 4: Sample SELECT / UPDATE / DELETE queries for Library Management System.
-- Great for verifying UI & API counts in DBeaver or Playwright tests.

-- 1. Dashboard Summary Counts
SELECT
    (SELECT COUNT(*)::int FROM books)                                          AS total_books,
    (SELECT COUNT(*)::int FROM books WHERE is_available = TRUE)                AS available_books,
    (SELECT COUNT(*)::int FROM members WHERE is_active = TRUE)                 AS active_members,
    (SELECT COUNT(*)::int FROM borrow_records WHERE is_returned = FALSE)       AS currently_borrowed_books,
    (SELECT COUNT(*)::int FROM borrow_records
     WHERE is_returned = FALSE AND due_date < CURRENT_DATE)                    AS overdue_books;

-- 2. View all books and filter by category or availability
SELECT * FROM books ORDER BY book_id;
SELECT * FROM books WHERE category = 'IT' AND is_available = TRUE ORDER BY book_id;

-- 3. View all members and filter by active status
SELECT * FROM members ORDER BY member_id;
SELECT * FROM members WHERE is_active = TRUE ORDER BY member_id;

-- 4. View borrow records with joined book and member details + computed status
SELECT
    br.borrow_id,
    br.book_id,
    b.book_name,
    b.isbn,
    br.member_id,
    (m.first_name || ' ' || m.last_name) AS member_name,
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
ORDER BY br.borrow_id DESC;

-- 5. Simulate returning a borrowed book (Transaction)
-- BEGIN;
-- UPDATE borrow_records SET is_returned = TRUE, return_date = NOW() WHERE borrow_id = 1;
-- UPDATE books SET is_available = TRUE WHERE book_id = 2;
-- COMMIT;
