# Finance System Backend

A robust, production-quality financial management system backend built with **TypeScript**, **Express**, **SQLite**, and **Sequelize**.

## Features

- **User Management**: Create and list users with specific roles.
- **Financial Records (CRUD)**: Full management of income and expense records.
- **Advanced Filtering**: Filter records by date range, category, type, and user.
- **Summary Analytics**:
  - Total Income & Expenses
  - Current Balance
  - Category-wise breakdown
  - Monthly summary
  - Recent transactions
- **Role-Based Access Control (RBAC)**:
  - `VIEWER`: Read-only access to records.
  - `ANALYST`: Read access + advanced filtering + analytics.
  - `ADMIN`: Full access (Create, Read, Update, Delete).
- **Validation & Error Handling**: Robust input validation using **Zod** and centralized error handling.

## Tech Stack

- **Runtime**: Node.js (TypeScript)
- **Framework**: Express.js
- **Database**: SQLite
- **ORM**: Sequelize
- **Validation**: Zod
- **Logging**: Morgan

## Project Structure

```text
/src/backend/
├── db.ts               # Database connection & initialization
├── models/             # Sequelize models (User, FinancialRecord)
├── schemas/            # Zod validation schemas
├── services/           # Business logic (UserService, FinanceService)
├── routes/             # Express API routes
├── middleware/         # RBAC & Authentication middleware
└── seed.ts             # Database seeding script
```

## Setup & Usage

### 1. Install Dependencies
```bash
npm install
```

### 2. Seed the Database
```bash
npx tsx src/backend/seed.ts
```

### 3. Start the Server
```bash
npm run dev
```
The server will be running at `http://localhost:3000`.

## API Endpoints

### Users
- `GET /api/users`: List all users.
- `POST /api/users`: Create a new user.

### Financial Records
- `GET /api/records`: List/Filter records (Requires `x-user-id` header).
- `POST /api/records`: Create a record (Requires `ADMIN` or `ANALYST` role).
- `PUT /api/records/:id`: Update a record (Requires `ADMIN` role).
- `DELETE /api/records/:id`: Delete a record (Requires `ADMIN` role).

### Analytics
- `GET /api/analytics`: Get financial summary (Requires `ADMIN` or `ANALYST` role).

## Sample Requests

### Create a Record (POST /api/records)
**Headers**: `x-user-id: 1`
```json
{
  "amount": 1500.50,
  "type": "INCOME",
  "category": "Freelance",
  "date": "2026-04-01",
  "notes": "Project payment",
  "userId": 1
}
```

## Assumptions Made
1. **Authentication**: For demonstration, authentication is handled via a simple `x-user-id` header. In production, this would be replaced by JWT or Session-based auth.
2. **Database**: SQLite is used for simplicity and ease of setup, but the Sequelize ORM makes it easy to switch to PostgreSQL or MySQL.
3. **Roles**: Roles are strictly enforced at the middleware level.
