# AGENTS.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

This is a **Queue Management System** for a school/institution with two service windows: **Cashier (CS)** and **Registrar (RT)**. It supports priority queuing, staff performance tracking, and KPI analytics. The system is designed to run on XAMPP (Windows).

The project is a monorepo with two separate applications sharing a single Git root:
- `queuing-system-backend/` — Laravel 12 REST API (PHP 8.2+)
- `queuing-system-frontend/` — React 18 SPA (Vite)

## Build and Development Commands

All commands assume your working directory is within the respective subdirectory.

### Backend (`queuing-system-backend/`)

```
# First-time setup (installs deps, generates key, runs migrations, builds frontend assets)
composer setup

# Start all dev services concurrently (Laravel server, queue worker, log tail, Vite)
composer dev

# Run tests
composer test

# Run a single test file
php artisan test --filter=ExampleTest

# Run a specific test method
php artisan test --filter=ExampleTest::test_that_true_is_true

# Run migrations
php artisan migrate

# Seed the database
php artisan db:seed

# Lint/format PHP code
./vendor/bin/pint
```

### Frontend (`queuing-system-frontend/`)

```
npm install
npm run dev       # Vite dev server on port 3000
npm run build     # Production build
npm run preview   # Preview production build
```

## Architecture

### Backend — Laravel API

**Authentication**: Laravel Sanctum (token-based). The frontend stores the Bearer token in `localStorage` and sends it via `Authorization` header. Public endpoints (ticket generation, waiting list) do not require auth.

**Database**: Configured for MySQL via XAMPP (see `.env` `DB_CONNECTION=mysql`). Tests use in-memory SQLite. All models use **custom primary keys** (not the default `id`):
- `User` → `user_id`
- `QueueTicket` → `ticket_id`
- `ServiceTransaction` → `transaction_id`
- `ServiceLog` → `log_id`
- `KpiMonitoring` → `kpi_id`
- `PerformanceRule` → `rule_id`

All models set `$timestamps = false` (no `updated_at` columns; `created_at` is manually managed where present).

**API routes** are all in `routes/api.php` (prefixed with `/api`). Key controllers:
- `AuthController` — register, login, logout, me
- `QueueController` — ticket generation, call next, complete, cancel
- `StaffController` — CRUD for staff users, performance stats
- `KpiController` — KPI generation from service transactions, dashboard analytics

**Ticket numbering**: Format is `{service_type}-{priority_type}-{YYYYMMDD}-{sequential}` (e.g., `CS-N-20260224-0001`). Priority tickets (`P`) are served before normal (`N`) using MySQL's `FIELD()` ordering.

**User roles**: `admin` and `staff`. Staff have a `position` field (`cashier` or `registrar`) that determines which service type queue they serve.

**KPI scoring**: Weighted average of performance ratings (Excellent=5, Very Good=4, Good=3, Fair=2, Poor=1) over a date range.

### Frontend — React SPA

**Routing** (react-router-dom v6): `App.jsx` defines all routes and manages auth state. Role-based access: staff see `StaffPanel`, admins see `AdminPanel`.

**API layer**: All backend communication is in `src/api.js` — plain `fetch()` calls, no Axios. Auth token is attached via a `getHeaders(includeAuth)` helper.

**Vite proxy**: The dev server on port 3000 proxies `/api` requests to `http://localhost:8000` (the Laravel backend).

**Pages**:
- `Kiosk` — public ticket generation (service type → priority → ticket receipt)
- `QueueDisplay` — public display board, auto-refreshes every 5 seconds
- `Login` — staff/admin authentication
- `StaffPanel` — call next ticket, complete/cancel; polls waiting count every 5 seconds
- `AdminPanel` — staff CRUD, queue overview; polls every 10 seconds

**Incomplete features**: The "Rating & KPI" sections on StaffPanel and AdminPanel are UI placeholders (disabled buttons with "Coming soon" labels). The backend API endpoints for KPI exist but are not yet wired to the frontend.

### Data Flow

1. Customer selects service + priority at Kiosk → `POST /api/queue/generate` → ticket created with `waiting` status
2. Staff calls next → `POST /api/queue/call` → ticket status becomes `serving`, `ServiceTransaction` created with `start_time`
3. Staff completes → `PUT /api/queue/{id}/complete` → ticket status becomes `done`, `end_time` and `duration_seconds` recorded
4. All significant actions are logged to `service_logs` table
