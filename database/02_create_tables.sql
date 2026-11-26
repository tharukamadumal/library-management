-- Step 2: Create tables for Library Management System.
-- Run while connected to the "library_management" database.

-- 1. user_accounts (UserAccounts)
CREATE TABLE IF NOT EXISTS user_accounts (
    user_id    SERIAL       PRIMARY KEY,
    user_name  VARCHAR(50)  NOT NULL UNIQUE CHECK (length(trim(user_name)) > 0),
    password   VARCHAR(255) NOT NULL CHECK (length(password) > 0),
    is_active  BOOLEAN      NOT NULL DEFAULT TRUE,
    created_on TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 2. books (Books)
CREATE TABLE IF NOT EXISTS books (
    book_id      SERIAL       PRIMARY KEY,
    book_name    VARCHAR(150) NOT NULL CHECK (length(trim(book_name)) > 0),
    book_author  VARCHAR(100) NOT NULL CHECK (length(trim(book_author)) > 0),
    category     VARCHAR(50)  NOT NULL CHECK (length(trim(category)) > 0),
    isbn         VARCHAR(20)  NOT NULL UNIQUE CHECK (length(trim(isbn)) > 0),
    is_available BOOLEAN      NOT NULL DEFAULT TRUE,
    created_on   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 3. members (Members)
CREATE TABLE IF NOT EXISTS members (
    member_id     SERIAL      PRIMARY KEY,
    first_name    VARCHAR(60) NOT NULL CHECK (length(trim(first_name)) > 0),
    last_name     VARCHAR(60) NOT NULL CHECK (length(trim(last_name)) > 0),
    mobile_number VARCHAR(15) NOT NULL UNIQUE CHECK (mobile_number ~ '^[0-9]{10}$'),
    is_active     BOOLEAN     NOT NULL DEFAULT TRUE,
    created_on    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. borrow_records (BorrowRecords)
CREATE TABLE IF NOT EXISTS borrow_records (
    borrow_id   SERIAL      PRIMARY KEY,
    book_id     INTEGER     NOT NULL REFERENCES books (book_id) ON DELETE CASCADE,
    member_id   INTEGER     NOT NULL REFERENCES members (member_id) ON DELETE CASCADE,
    borrowed_on TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    due_date    DATE        NOT NULL,
    return_date TIMESTAMPTZ NULL,
    is_returned BOOLEAN     NOT NULL DEFAULT FALSE
);

-- Helpful indexes for filtering and lookups
CREATE INDEX IF NOT EXISTS idx_books_category ON books (category);
CREATE INDEX IF NOT EXISTS idx_books_is_available ON books (is_available);
CREATE INDEX IF NOT EXISTS idx_members_is_active ON members (is_active);
CREATE INDEX IF NOT EXISTS idx_borrow_records_book_id ON borrow_records (book_id);
CREATE INDEX IF NOT EXISTS idx_borrow_records_member_id ON borrow_records (member_id);
CREATE INDEX IF NOT EXISTS idx_borrow_records_is_returned ON borrow_records (is_returned);
