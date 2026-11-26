-- Step 3: Sample data for testing Library Management System.
-- Run while connected to the "library_management" database.

-- 1. Sample system users (1 active admin, 1 active librarian, 1 inactive user for testing 403 login rule)
INSERT INTO user_accounts (user_name, password, is_active) VALUES
    ('admin',     'admin123',     TRUE),
    ('librarian', 'lib123',       TRUE),
    ('suspended', 'suspended123', FALSE)
ON CONFLICT (user_name) DO NOTHING;

-- 2. Sample books across categories (some available, some currently borrowed)
INSERT INTO books (book_name, book_author, category, isbn, is_available) VALUES
    ('Clean Code',                         'Robert C. Martin',     'IT',        '9780132350884', TRUE),
    ('The Pragmatic Programmer',           'Andrew Hunt',          'IT',        '9780201616224', FALSE),
    ('Dune',                               'Frank Herbert',        'Fiction',   '9780441172719', TRUE),
    ('A Brief History of Time',            'Stephen Hawking',      'Science',   '9780553380163', FALSE),
    ('Sapiens: A Brief History of Humankind', 'Yuval Noah Harari', 'History',   '9780062316097', TRUE),
    ('Steve Jobs',                         'Walter Isaacson',      'Biography', '9781451648539', TRUE)
ON CONFLICT (isbn) DO NOTHING;

-- 3. Sample library members (active and inactive for testing borrow rules)
INSERT INTO members (first_name, last_name, mobile_number, is_active) VALUES
    ('Nimal',   'Perera',   '0771234567', TRUE),
    ('Kamala',  'Silva',    '0712345678', TRUE),
    ('Kasun',   'Jayasinghe','0753456789', TRUE),
    ('Sunil',   'Fernando', '0769876543', FALSE)
ON CONFLICT (mobile_number) DO NOTHING;

-- 4. Sample borrow records:
-- Record 1: Book 2 ("The Pragmatic Programmer") currently borrowed by Member 1 (due in 14 days)
-- Record 2: Book 4 ("A Brief History of Time") currently borrowed by Member 2 (OVERDUE: due 5 days ago)
-- Record 3: Book 1 ("Clean Code") borrowed and already returned by Member 3
INSERT INTO borrow_records (book_id, member_id, borrowed_on, due_date, return_date, is_returned) VALUES
    (2, 1, NOW() - INTERVAL '3 days',  CURRENT_DATE + 11, NULL,                        FALSE),
    (4, 2, NOW() - INTERVAL '19 days', CURRENT_DATE - 5,  NULL,                        FALSE),
    (1, 3, NOW() - INTERVAL '20 days', CURRENT_DATE - 6,  NOW() - INTERVAL '8 days',   TRUE);
