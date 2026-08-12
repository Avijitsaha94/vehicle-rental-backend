# Vehicle Rental Management Backend

A REST API for a vehicle rental company — staff manage the fleet, record customer
bookings, and pull monthly revenue reports per vehicle.

## Tech Stack

- Node.js + TypeScript (OOP layered architecture — controllers → services → repositories)
- Express 5
- Knex (query builder) + PostgreSQL
- JWT authentication
- Joi (validation)
- Multer (photo uploads)
- ESLint + Prettier

## Project Structure

```
src/
├── config/         # env loader, Knex/DB connection (+ pg date type parser fix)
├── types/          # shared TypeScript types & DTOs
├── middlewares/     # auth, error handler, upload, validation, rate limiter
├── validators/      # Joi schemas per module
├── modules/
│   ├── auth/
│   ├── vehicles/
│   ├── rentals/
│   └── reports/
├── db/
│   ├── migrations/
│   └── seeds/
├── utils/           # AppError, response helpers, date/overlap utils, JWT, request helpers
├── app.ts
└── server.ts
```

## Setup & Run Instructions

### 1. Prerequisites
- Node.js 18+
- PostgreSQL 14+ running locally (or accessible via network)

### 2. Clone & Install
```bash
git clone <your-repo-url>
cd vehicle-rental-backend
npm install
```

### 3. Configure Environment
```bash
cp .env.example .env
```
Edit `.env` and set your actual DB credentials, JWT secret, etc.

### 4. Create the Database
```bash
psql -U postgres -c "CREATE DATABASE vehicle_rental;"
```

### 5. Run Migrations
```bash
npm run migrate
```

### 6. Seed Sample Data
```bash
npm run seed
```

This creates:
- 2 staff accounts — login: `admin@rental.com` / `password123`
- 5 sample vehicles
- 6 sample rentals — including one that spans **July 29 – Aug 3, 2026** (tests
  month-boundary handling in the report), a same-day rental (tests the
  1-day-minimum rule), and a cancelled rental.

### 7. Start the Server
```bash
npm run dev      # development, with auto-reload
npm run build && npm start   # production build
```

Server runs on `http://localhost:4000` by default. Health check: `GET /health`.

## API Endpoints

### Auth
| Method | Route | Description |
|---|---|---|
| POST | `/auth/login` | Login with email/password, returns JWT |

### Vehicles (all require `Authorization: Bearer <token>`)
| Method | Route | Description |
|---|---|---|
| GET | `/vehicles` | List vehicles — `?page&limit&category&search` |
| GET | `/vehicles/:id` | Get one vehicle |
| POST | `/vehicles` | Create vehicle (multipart form-data, `photo` field optional) |
| PUT | `/vehicles/:id` | Update vehicle — text fields and/or photo replacement, at least one required |
| DELETE | `/vehicles/:id` | Soft delete |

### Rentals (all require auth)
| Method | Route | Description |
|---|---|---|
| GET | `/rentals` | List rentals — `?page&limit&vehicle_id&status&start_date&end_date` |
| GET | `/rentals/:id` | Get one rental |
| POST | `/rentals` | Create booking — 409 on date overlap with an active (booked/ongoing) rental |
| PUT | `/rentals/:id` | Update booking — re-checks overlap if dates change |
| DELETE | `/rentals/:id` | Delete rental |

### Reports (requires auth)
| Method | Route | Description |
|---|---|---|
| GET | `/reports/rentals?month=YYYY-MM&vehicle_id=` | Monthly per-vehicle report + top vehicle |

## Key Design Decisions

**Double-booking prevention** — Two date ranges overlap iff
`existingStart <= newEnd AND existingEnd >= newStart`. Only rentals with an
active status (`booked`/`ongoing`) block new bookings — `completed`/`cancelled`
rentals free up the vehicle. Checked in `RentalService` on both create and
update, wrapped in a Knex transaction so two concurrent requests for the same
vehicle/dates cannot both succeed.

**Monthly report** — Each rental's date range is clamped to the requested
month's range (`clampRangeToMonth` in `date.util.ts`) before counting days and
revenue, so a rental spanning July 29 – Aug 3 contributes only 3 days to the
August report. Verified against a real database with the exact example from
the spec.

**Soft delete** — Vehicles are never hard-deleted (FK `ON DELETE RESTRICT`
also enforces this at the DB level) so rental history stays intact.

**Server-side pricing** — `total_amount` is always calculated server-side from
`daily_rate × inclusive day count`, never trusted from the client.

**PostgreSQL date handling** — `pg` parses SQL `date` columns as JS `Date`
objects by default, which is timezone-sensitive and breaks plain
`'YYYY-MM-DD'` string logic. `src/config/db.ts` overrides this (OID 1082) to
keep dates as raw strings everywhere in the app.

**Express 5 query handling** — In Express 5, `req.query` is a read-only getter
that re-parses the URL on every access, so validated/coerced query values are
stored on `req.validatedQuery` instead (see `validate.middleware.ts`).

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start dev server with auto-reload |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled build |
| `npm run migrate` | Run pending migrations |
| `npm run migrate:rollback` | Rollback last migration batch |
| `npm run seed` | Run seed files |
| `npm run lint` | Lint the codebase |
| `npm run lint:fix` | Lint and auto-fix |
| `npm run format` | Format with Prettier |

## Bonus Items Implemented

- Availability check + insert wrapped in a Knex transaction (prevents race
  conditions on simultaneous bookings)
- Pagination and filtering on `/rentals`
- Rate limiting on `/auth/login` (`express-rate-limit`)
