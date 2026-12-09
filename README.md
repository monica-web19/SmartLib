# SmartLib — QR Code-Based Book Issue and Return System

**Tagline:** *Your Library. Smarter. Simpler.*

SmartLib is a production-ready university library management platform featuring per-copy QR code generation and browser scanning, role-based portals for **Students**, **Librarians**, and **Administrators**, automated overdue fine calculation (`₹`), and a three-theme UI (**Emerald & Ivory**, **Midnight Navy**, **Burgundy & Champagne**) with Light and Dark modes.

---

## Features

- **QR-Coded Physical Copies:** Every physical copy gets a unique ID (`BK001-C01`) and scannable QR label (`SMARTLIB:COPY:BK001-C01`) with preview, PNG download, print, and reprint support.
- **Browser QR Scanning:** Uses `html5-qrcode` with camera selection, permission error handling, manual Copy ID fallback, and Demo Mode codes.
- **Atomic Issue & Return Workflows:** MongoDB transactions prevent duplicate concurrent issues or double returns; calendar-day overdue fines (`₹`) are calculated from configurable library settings.
- **Role-Based Portals & Admin Governance:**
  - **Student Portal:** Dashboard, searchable/filterable catalogue, shelf locations, reservations for unavailable titles, and borrowing/fine history.
  - **Librarian Portal:** KPI dashboard, Recharts analytics, book & copy management, student verification, QR scanner, issue/return desks, due dates, reservations, and reports.
  - **Admin Approval Portal:** Dedicated `/admin/dashboard` to review, approve, or reject pending librarian registrations.
- **Three-Theme Design System:** Emerald & Ivory, Midnight Navy, and Burgundy & Champagne in both Light and Dark modes, persisted in `localStorage`.

---

## Technology Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router DOM, Axios, Lucide React, Recharts, React Hot Toast, `html5-qrcode`, `qrcode`
- **Backend:** Node.js, Express.js, MongoDB Atlas, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, Zod, Helmet, Morgan, CORS, `qrcode`

---

## Project Structure

```text
smartlib/
  backend/
    src/
      config/       # env.js, db.js (DNS SRV config + MongoDB transactions)
      controllers/  # auth, admin, book, copy, student, transaction, reservation, report, settings
      middleware/   # authMiddleware, errorMiddleware, validateMiddleware, rateLimitMiddleware
      models/       # User, Book, BookCopy, Transaction, Reservation, LibrarySettings
      routes/       # /api/v1 modular Express routers
      seeds/        # seed.js (explicit manual run only)
      services/     # Business logic & atomic operations
      utils/        # ApiError, apiResponse, asyncHandler, qrGenerator
      validators/   # Zod request schemas
    app.js
    server.js
    .env.example
  frontend/
    src/
      assets/
      components/   # common, books, qr, theme
      config/       # themes.js
      context/      # AuthContext.jsx, ThemeContext.jsx
      data/         # navigation.js
      hooks/        # useAuth, useTheme, useDebounce
      layouts/      # AuthLayout, DashboardLayout
      pages/        # public, auth, admin, dashboard, books, students, transactions, reports, student, settings
      routes/       # AppRoutes, ProtectedRoute
      services/     # apiClient & domain API modules
      styles/       # index.css
      utils/        # formatters, storage
    vercel.json     # SPA rewrite rules for Vercel
    .env.example
  render.yaml       # Render deployment blueprint for backend
  MONGODB_ATLAS_SETUP.md
  README.md
  .gitignore
```

---

## Local Installation & Running

### 1. Database Setup
Follow [MONGODB_ATLAS_SETUP.md](MONGODB_ATLAS_SETUP.md) to create your MongoDB Atlas cluster, network access rule, and database user.

> **Database Name Selection:** The target MongoDB database is controlled strictly by the path in `MONGODB_URI` (e.g., `...mongodb.net/smartlib?...` selects `smartlib`; omitting the path defaults to `test`). Set your desired production database name in `MONGODB_URI` before deploying.

### 2. Backend (`smartlib/backend`)
```bash
cd smartlib/backend
cp .env.example .env
# Edit .env with MONGODB_URI, JWT_SECRET, FRONTEND_URL=http://localhost:5173, and SEED_DEMO_PASSWORD
npm install
npm run seed   # Optional: populate demo data (never auto-runs in production)
npm run dev
```
Backend runs at `http://localhost:5000` (health check: `GET /api/v1/health`).

### 3. Frontend (`smartlib/frontend`)
```bash
cd smartlib/frontend
cp .env.example .env
# Ensure VITE_API_BASE_URL=http://localhost:5000/api/v1
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.

---

## Environment Variables

### Backend (`backend/.env.example`)
| Variable | Purpose |
|---|---|
| `NODE_ENV` | `development` or `production` |
| `PORT` | HTTP port (`5000` local, `10000` on Render) |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Long random secret for signing JWTs |
| `JWT_EXPIRES_IN` | Token lifetime (e.g. `7d`) |
| `FRONTEND_URL` | Allowed CORS origin(s), comma-separated (e.g. `https://your-app.vercel.app`) |
| `DAILY_FINE` | Default daily overdue fine in ₹ (`5`) |
| `BORROWING_PERIOD_DAYS` | Default borrowing duration in days (`14`) |
| `SEED_DEMO_PASSWORD` | Password used only when running `npm run seed` |

### Frontend (`frontend/.env.example`)
| Variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | Versioned backend API URL (e.g. `https://your-backend.onrender.com/api/v1`) |

---

## Production Deployment

### Backend on Render
1. Push the `smartlib/` repository to GitHub (verify `.env` files are excluded by `.gitignore`).
2. In Render, create a **New Web Service** (or use `smartlib/render.yaml` Blueprint):
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/v1/health`
3. Set all environment variables (`NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `FRONTEND_URL`, `DAILY_FINE`, `BORROWING_PERIOD_DAYS`) in the Render dashboard.
4. In MongoDB Atlas **Network Access**, allow Render's outbound IPs (or configure your Atlas network rule accordingly).

### Frontend on Vercel
1. In Vercel, import the same GitHub repository:
   - **Root Directory:** `frontend`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
2. Set `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api/v1`.
3. `smartlib/frontend/vercel.json` handles SPA route rewrites so refreshing `/librarian/dashboard`, `/admin/dashboard`, or `/student/catalog` works cleanly.
4. Note: Browser camera access for `html5-qrcode` requires **HTTPS** (provided automatically by Vercel).

### Deployment URLs
- **Frontend (Vercel):** `<pending-live-deploy>`
- **Backend API (Render):** `<pending-live-deploy>/api/v1`

---

## Demo Accounts (When Seeded with `npm run seed`)

All seeded demo accounts use the password you configured in `SEED_DEMO_PASSWORD` when running `npm run seed`:

| Role | Email | ID | Login Page |
|---|---|---|---|
| **Admin** | `admin@smartlib.example.edu` | `ADM-DEMO-001` | `/login/librarian` |
| **Approved Librarian** | `librarian1@smartlib.example.edu` | `LIB-DEMO-001` | `/login/librarian` |
| **Pending Librarian** | `pending.librarian@smartlib.example.edu` | `LIB-DEMO-003` | Blocked until approved by Admin |
| **Student** | `student001@smartlib.example.edu` | `STU-DEMO-001` | `/login/student` |
