# Finance Dashboard Backend

A Node.js + Express + MongoDB backend for a finance dashboard system with role-based access control, financial record management, internal bank account ledger-based calculations, and dashboard analytics.

---

## Tech Stack

| Layer            | Technology                                |
| ---------------- | ----------------------------------------- |
| Runtime          | Node.js (ESM modules)                     |
| Framework        | Express.js v5                             |
| Database         | MongoDB via Mongoose (v9)                 |
| Auth             | JWT (cookie + Authorization header)       |
| Validation       | Zod                                       |
| Password hashing | bcryptjs                                  |
| Email            | Resend                                    |
| Security         | CORS, Content-Type enforcement middleware |

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Create a `.env` file in the project root:

```env
PORT=3001
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net
JWT_SECRET=your_super_secret_key
NODE_ENV=development
RESEND_API_KEY=re_xxxxxxxxxxxx
FROM_EMAIL=noreply@yourdomain.com
CORS_ORIGIN=http://localhost:5173 # Use comma-separated list for multiple origins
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

> **Note:** All incoming non-GET requests holding bodies (POST, PUT, PATCH) strictly require the `Content-Type: application/json` header, otherwise the API returns a `415 Unsupported Media Type` rejection.

### Health — `/api/health`
| Method | Endpoint | Access | Description               |
| ------ | -------- | ------ | ------------------------- |
| GET    | `/`      | Public | Uptime and Database state |

### Auth — `/api/auth`
| Method | Endpoint    | Access | Body                        |
| ------ | ----------- | ------ | --------------------------- |
| POST   | `/register` | Public | `{ email, name, password }` |
| POST   | `/login`    | Public | `{ email, password }`       |
| POST   | `/logout`   | Public | —                           |

### Users — `/api/users`
| Method | Endpoint      | Access            | Description                |
| ------ | ------------- | ----------------- | -------------------------- |
| GET    | `/me`         | Any authenticated | Get own profile            |
| GET    | `/`           | Admin             | List all users (paginated) |
| GET    | `/:id`        | Admin             | Get user by ID             |
| PATCH  | `/:id/role`   | Admin             | Update user role           |
| PATCH  | `/:id/status` | Admin             | Activate / deactivate user |

### Financial Records — `/api/records`
| Method | Endpoint | Access                 | Description                        |
| ------ | -------- | ---------------------- | ---------------------------------- |
| GET    | `/`      | Viewer, Analyst, Admin | List records (filtered, paginated) |
| GET    | `/:id`   | Viewer, Analyst, Admin | Get single record                  |
| POST   | `/`      | Admin                  | Create record                      |
| PATCH  | `/:id`   | Admin                  | Update record                      |
| DELETE | `/:id`   | Admin                  | Soft-delete record                 |


### Dashboard — `/api/dashboard`
> Requires `analyst` or `admin` role.

| Method | Endpoint              | Description                                                           |
| ------ | --------------------- | --------------------------------------------------------------------- |
| GET    | `/summary`            | Total income, expenses, net balance, category totals, recent activity |
| GET    | `/trends`             | Monthly or weekly income/expense trends                               |
| GET    | `/category-breakdown` | Spending breakdown by category                                        |

### Accounts — `/api/accounts`
Inherited from original banking backend. Complete account creation, retrieval, and dynamic verification of bounds using an immutable core ledger context.

### Transactions — `/api/transactions`
Inherited from original banking backend. Implements atomic two-phase real-time fund transfers between internal accounts, shielded by MongoDB Session (`Mongoose Session`). Handled strictly via Idempotent Keys to avert duplicate request charges.

---

## Validation & Error Handling

All inputs are meticulously validated sequentially with **Zod**, guarding inputs before they reach any controllers.
Example Validation error returns:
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

**Common HTTP Error Map:**
| Status | Meaning                             |
| ------ | ----------------------------------- |
| 400    | Bad request / validation error      |
| 401    | Unauthenticated                     |
| 403    | Authenticated but insufficient role |
| 404    | Resource not found                  |
| 409    | Conflict (e.g. duplicate email)     |
| 415    | Unsupported Media Type (JSON strictly required) |
| 500    | Internal server error               |


---

## Data Models

**User:** `email, name, password (hashed), role (viewer|analyst|admin), isActive, systemUser, timestamps`  
**FinancialRecord:** `user (ref), amount, type (income|expense), category, date, notes, isDeleted (soft delete), timestamps`  
**Account:** `user (ref), status (ACTIVE|FROZEN|CLOSED), currency, timestamps`  
**Transaction:** `fromAccount, toAccount, amount, status (PENDING|COMPLETED|FAILED|REVERSED), idempotencyKey, timestamps`  
**Ledger:** `account (ref), type (DEBIT|CREDIT), amount, transaction (ref), timestamps (immutable)`

---

