# Library Management System

Full-stack **Library Management System** built with **Angular 22** (Frontend), **Node.js + Express + TypeScript** (Backend REST API), and **PostgreSQL** (`library_management` database).

## 1. Architecture

```
 Browser (Angular 22, :4200)
   pages -> services (HttpClient)
        │  HTTP + JSON
        ▼
 Express API (:3000)  /api/library-mgt-service/...
   routes -> controllers -> services -> database (pg Pool)
        │  parameterized SQL + transactions
        ▼
 PostgreSQL (database: library_management)
   tables: user_accounts, books, members, borrow_records
```

## 2. Folder Structure

```
Library Management/
├── database/
│   ├── 01_create_database.sql
│   ├── 02_create_tables.sql
│   ├── 03_sample_data.sql
│   └── 04_sample_queries.sql
├── backend/
│   ├── .env.example  package.json  tsconfig.json
│   └── src/  server.ts  app.ts
│       ├── database/     db.ts (connection pool)
│       ├── models/       AppError, UserAccount, Book, Member, BorrowRecord
│       ├── middleware/   validation.ts, errorHandler.ts
│       ├── services/     userService, dashboardService, bookService, memberService, borrowService
│       ├── controllers/  userController, dashboardController, bookController, memberController, borrowController
│       └── routes/       userRoutes, dashboardRoutes, bookRoutes, memberRoutes, borrowRoutes
├── frontend/             Angular 22 application
│   └── src/app/
│       ├── models/       library.model.ts
│       ├── services/     auth, dashboard, book, member, borrow services
│       ├── shared/       alert.ts, error-message.ts
│       └── pages/        login, register, home, add-book, edit-book, view-books,
│                         add-member, edit-member, view-members, borrow-book,
│                         return-book, view-borrow-records
├── postman/              Library_Management_API.postman_collection.json
└── docs/                 API_DOCUMENTATION.md
```

## 3. Running the Application

### Database (`library_management`)
The `library_management` PostgreSQL database is already created and seeded with sample data. To recreate or reset it manually:
```bash
psql -h localhost -U postgres -f database/01_create_database.sql
psql -h localhost -U postgres -d library_management -f database/02_create_tables.sql
psql -h localhost -U postgres -d library_management -f database/03_sample_data.sql
```

### Backend (`http://localhost:3000`)
```bash
cd backend
npm install
npm run dev
```

### Frontend (`http://localhost:4200`)
```bash
cd frontend
npm install --legacy-peer-deps
npm start
```

## 4. Default Sample Accounts
- **Active Admin**: `admin` / `admin123`
- **Active Librarian**: `librarian` / `lib123`
- **Inactive Account (tests 403 Forbidden)**: `suspended` / `suspended123`
