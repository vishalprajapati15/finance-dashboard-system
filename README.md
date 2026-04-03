# Finance Dashboard Backend

A Node.js + Express + MongoDB backend for a finance dashboard system with role-based access control, financial record management, and dashboard analytics.

---

## Tech Stack

| Layer            | Technology                          |
| ---------------- | ----------------------------------- |
| Runtime          | Node.js (ESM modules)               |
| Framework        | Express.js v5                       |
| Database         | MongoDB via Mongoose                |
| Auth             | JWT (cookie + Authorization header) |
| Validation       | Zod                                 |
| Password hashing | bcryptjs                            |
| Email            | Resend                              |

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Create a `.env` file in the project root:

```env
PORT=3000
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net
JWT_SECRET=your_super_secret_key
NODE_ENV=development
RESEND_API_KEY=re_xxxxxxxxxxxx
FROM_EMAIL=noreply@yourdomain.com
```

### 3. Run

```bash
# Development (with nodemon)
npm run dev

# Production
npm start
```

---

## Roles

| Role      | Permissions                                                 |
| --------- | ----------------------------------------------------------- |
| `viewer`  | Read financial records                                      |
| `analyst` | Read records + access all dashboard analytics               |
| `admin`   | Full access — create, update, delete records + manage users |

Default role for new registrations is `viewer`. An admin must manually promote users.

---

## API Reference

### Auth — `/api/auth`

| Method | Endpoint    | Access | Body                        |
| ------ | ----------- | ------ | --------------------------- |
| POST   | `/register` | Public | `{ email, name, password }` |
| POST   | `/login`    | Public | `{ email, password }`       |
| POST   | `/logout`   | Public | —                           |

---

### Users — `/api/users`

| Method | Endpoint      | Access            | Description                |
| ------ | ------------- | ----------------- | -------------------------- |
| GET    | `/me`         | Any authenticated | Get own profile            |
| GET    | `/`           | Admin             | List all users (paginated) |
| GET    | `/:id`        | Admin             | Get user by ID             |
| PATCH  | `/:id/role`   | Admin             | Update user role           |
| PATCH  | `/:id/status` | Admin             | Activate / deactivate user |

**Update role body:**

```json
{ "role": "analyst" }
```

**Update status body:**

```json
{ "isActive": false }
```

**List users query params:** `?role=analyst&isActive=true&page=1&limit=20`

---

### Financial Records — `/api/records`

| Method | Endpoint | Access                 | Description                        |
| ------ | -------- | ---------------------- | ---------------------------------- |
| GET    | `/`      | Viewer, Analyst, Admin | List records (filtered, paginated) |
| GET    | `/:id`   | Viewer, Analyst, Admin | Get single record                  |
| POST   | `/`      | Admin                  | Create record                      |
| PATCH  | `/:id`   | Admin                  | Update record                      |
| DELETE | `/:id`   | Admin                  | Soft-delete record                 |

**Create / Update body:**

```json
{
  "amount": 5000,
  "type": "income",
  "category": "salary",
  "date": "2026-04-01T00:00:00.000Z",
  "notes": "April salary"
}
```

**Valid categories:** `salary`, `freelance`, `investment`, `business`, `food`, `transport`, `utilities`, `healthcare`, `education`, `entertainment`, `shopping`, `rent`, `taxes`, `insurance`, `other`

**Filter query params:** `?type=income&category=salary&startDate=2026-01-01T00:00:00.000Z&endDate=2026-04-01T00:00:00.000Z&page=1&limit=20`

---

### Dashboard — `/api/dashboard`

> Requires `analyst` or `admin` role.

| Method | Endpoint              | Description                                                           |
| ------ | --------------------- | --------------------------------------------------------------------- |
| GET    | `/summary`            | Total income, expenses, net balance, category totals, recent activity |
| GET    | `/trends`             | Monthly or weekly income/expense trends                               |
| GET    | `/category-breakdown` | Spending breakdown by category                                        |

**Summary query params:** `?startDate=2026-01-01T00:00:00.000Z&endDate=2026-04-01T00:00:00.000Z`

**Trends query params:** `?year=2026&period=monthly` (period: `monthly` or `weekly`)

**Category breakdown query params:** `?type=expense&startDate=...&endDate=...`

---

### Accounts — `/api/accounts`

Inherited from original banking backend. Account creation and management. Uses ledger-based balance calculation.

### Transactions — `/api/transactions`

Inherited from original banking backend. Transfer funds between accounts with idempotency key support and MongoDB session-based atomicity.

---

## Validation

All inputs are validated with **Zod** before reaching controllers. Validation errors return:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Invalid email address" },
    { "field": "amount", "message": "Amount must be positive" }
  ]
}
```

---

## Error Response Format

All errors follow a consistent shape:

```json
{
  "success": false,
  "message": "Human-readable error description"
}
```

| Status | Meaning                             |
| ------ | ----------------------------------- |
| 400    | Bad request / validation error      |
| 401    | Unauthenticated                     |
| 403    | Authenticated but insufficient role |
| 404    | Resource not found                  |
| 409    | Conflict (e.g. duplicate email)     |
| 500    | Internal server error               |

---

## Data Models

### User

```
email, name, password (hashed), role (viewer|analyst|admin), isActive, systemUser, timestamps
```

### FinancialRecord

```
user (ref), amount, type (income|expense), category, date, notes, isDeleted (soft delete), timestamps
```

### Account

```
user (ref), status (ACTIVE|FROZEN|CLOSED), currency, timestamps
```

### Transaction

```
fromAccount, toAccount, amount, status (PENDING|COMPLETED|FAILED|REVERSED), idempotencyKey, timestamps
```

### Ledger

```
account (ref), type (DEBIT|CREDIT), amount, transaction (ref), timestamps
```

---

## Assumptions & Tradeoffs

- **Soft deletes** on `FinancialRecord` — records are flagged `isDeleted: true` rather than removed, preserving data integrity for dashboard aggregations.
- **Ledger-based balance** from the original banking system is kept intact. The new `FinancialRecord` model is separate — it represents income/expense tracking entries, not bank transfers.
- **Role is set to `viewer` by default** at registration. This is intentional; an admin should explicitly promote users.
- **Zod replaces manual field checks** throughout. All coercion (e.g. string → number for pagination params) happens in validators, keeping controllers clean.
- **Dashboard queries are not user-scoped** — they aggregate all records. This matches the finance dashboard scenario where analysts view org-wide data.
- **Pagination** defaults to `page=1, limit=20` and is applied on all list endpoints.
