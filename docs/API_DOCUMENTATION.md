# Library Management System — API Documentation

Base URL: `http://localhost:3000/api/library-mgt-service`.
All responses return JSON:
```json
{
  "success": true,
  "message": "...",
  "data": ...
}
```
(`data` is omitted on error responses).

### HTTP Status Codes
- **200 OK** — Successful read, update, return, or delete
- **201 Created** — Resource created
- **400 Bad Request** — Invalid input, inactive member attempting to borrow, or already-returned book
- **401 Unauthorized** — Invalid login username or password
- **403 Forbidden** — Inactive user account attempting to log in
- **404 Not Found** — Record or route not found
- **409 Conflict** — Duplicate username, duplicate ISBN, duplicate mobile number, or attempting to borrow/delete an unavailable book
- **500 Internal Server Error** — Database or server failure

---

## 1. User Accounts (`/api/library-mgt-service/user`)

### `POST /user/login`
- **Body**: `{ "userName": "admin", "password": "admin123" }`
- **200 OK**:
  ```json
  {
    "success": true,
    "message": "Login successful",
    "data": {
      "userId": 1,
      "userName": "admin",
      "isActive": true,
      "createdOn": "2026-11-17T07:34:57.000Z"
    }
  }
  ```
- **401**: `"Invalid username or password"`
- **403**: `"User account is inactive"`

### `POST /user/register`
- **Body**: `{ "userName": "newuser", "password": "secret", "isActive": true }`
- **201 Created**: `"User registered"` + user object (without `password`).
- **409 Conflict**: `"Username already exists"`

### `GET /user/getAll`
- **200 OK**: Returns all users ordered by `userId` (`password` is never returned).

### `GET /user/getUserByID/:id`
- **200 OK**: Returns user by ID (`password` excluded). **400** invalid ID · **404** not found.

### `PATCH /user/update`
- **Body**: `{ "userId": 3, "isActive": true }`
- **200 OK**: `"User updated"` + updated user.

---

## 2. Dashboard (`/api/library-mgt-service/dashboard`)

### `GET /dashboard/summary`
- **200 OK**:
  ```json
  {
    "success": true,
    "message": "Dashboard summary retrieved",
    "data": {
      "totalBooks": 6,
      "availableBooks": 4,
      "activeMembers": 3,
      "currentlyBorrowedBooks": 2,
      "overdueBooks": 1,
      "totalMembers": 4,
      "totalUsers": 3
    }
  }
  ```

---

## 3. Books (`/api/library-mgt-service/book`)

### `GET /book/getAll?search=...&category=...&isAvailable=...`
- Query parameters (all optional):
  - `search`: filters `bookName`, `bookAuthor`, or `isbn` (case-insensitive)
  - `category`: e.g. `Fiction`, `Science`, `History`, `IT`, `Biography`
  - `isAvailable`: `true` or `false`
- **200 OK**: `{ "success": true, "message": "Books retrieved", "data": [ ... ] }`

### `GET /book/getBookByID/:id` & `GET /book/getByIsbn/:isbn`
- **200 OK**: `{ "success": true, "message": "Book retrieved", "data": { ... } }`
- **400** invalid ID · **404** not found.

### `POST /book/save`
- **Body**:
  ```json
  {
    "bookName": "Refactoring",
    "bookAuthor": "Martin Fowler",
    "category": "IT",
    "isbn": "9780134757599",
    "isAvailable": true
  }
  ```
- **201 Created**: `"Book created"` + book object.
- **409 Conflict**: `"Book with this ISBN already exists"`

### `PATCH /book/update`
- **Body**: `{ "bookId": 1, "bookName": "Clean Code (2nd Ed)", "isAvailable": true }`
- **200 OK**: `"Book updated"` + updated book. **404** not found · **409** duplicate ISBN.

### `DELETE /book/delete/:id`
- **200 OK**: `{ "success": true, "message": "Book deleted" }`
- **409 Conflict**: `"Cannot delete a book that is currently borrowed"`

---

## 4. Members (`/api/library-mgt-service/member`)

### `GET /member/getAll?isActive=...&search=...`
- **200 OK**: `{ "success": true, "message": "Members retrieved", "data": [ ... ] }`

### `GET /member/getMemberByID/:id`
- **200 OK**: `{ "success": true, "message": "Member retrieved", "data": { ... } }`

### `POST /member/save`
- **Body**:
  ```json
  {
    "firstName": "Dilani",
    "lastName": "Bandara",
    "mobileNumber": "0778889990",
    "isActive": true
  }
  ```
- **201 Created**: `"Member created"` + member object.
- **400 Bad Request**: `"mobileNumber must be a valid 10-digit mobile number"`
- **409 Conflict**: `"Member with this mobile number already exists"`

### `PATCH /member/update`
- **Body**: `{ "memberId": 1, "mobileNumber": "0771234567", "isActive": true }`
- **200 OK**: `"Member updated"` + updated member.

---

## 5. Borrow & Return (`/api/library-mgt-service/borrow`)

### `POST /borrow/save` (also aliased at `POST /api/borrow`)
- **Body**:
  ```json
  {
    "bookId": 3,
    "memberId": 1,
    "dueDate": "2026-12-01"
  }
  ```
  (`dueDate` is optional; defaults to +14 days from today).
- **Business Rules**:
  1. If `books.is_available = false` → **409 Conflict**: `"Book is currently not available"`
  2. If `members.is_active = false` → **400 Bad Request**: `"Inactive member cannot borrow books"`
  3. Inserts into `borrow_records` and updates `books.is_available = false` in a transaction.
- **201 Created**: `"Book borrowed successfully"` + joined `BorrowRecord`.

### `PATCH /borrow/return`
- **Body**: `{ "borrowId": 1 }` OR `{ "bookId": 2 }`
- Sets `is_returned = true`, `return_date = NOW()`, and updates `books.is_available = true` in a transaction.
- **200 OK**: `"Book returned successfully"` + updated `BorrowRecord`.

### `GET /borrow/getAll?status=...`
- `status`: `all` | `borrowed` | `returned` | `overdue`
- **200 OK**: Returns joined borrow records with `bookName`, `isbn`, `memberName`, and computed `status` (`Borrowed`, `Returned`, `Overdue`).
