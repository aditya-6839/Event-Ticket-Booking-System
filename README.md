# Event Ticket Booking System (EventPass)

A full-stack Event Ticket Booking System built with **Node.js, TypeScript, Express, MongoDB (Mongoose)** and **React, TypeScript, Tailwind CSS**, following **Test-Driven Development (TDD)** (Red → Green → Refactor).

## Live Deployment
- **Frontend (Vercel):** https://event-ticket-booking-system-neon.vercel.app/
- **Backend API (Vercel):** https://event-ticket-booking-red.vercel.app/

## Project Structure

```
.
├── backend/        # Express + TypeScript + MongoDB REST API
├── frontend/       # React + TypeScript + Tailwind CSS SPA
├── prompts/        # AI chat history exports
└── README.md
```

## Features
- **Public Event Browsing:** Visitors can view upcoming events, search/filter by name, venue, category, date range, and price range, and view full event details (`/events/:id`) without logging in.
- **Authentication & Authorization:** JWT-based auth (with `httpOnly` cookie & Bearer token support), strong password validation (8+ chars, uppercase, lowercase, number, special character), and role-based access (`user` / `admin`).
- **Atomic Ticket Booking:** Concurrent-safe seat decrements, total price calculation at booking time, and validation against past events or overbooking.
- **Booking Management:** View personal bookings with event details and cancel confirmed bookings before the event starts (automatically restoring seats).
- **Admin Dashboard:** Create, update, delete events, and add seats to existing events.

---

## Local Setup

### 1. Backend (`backend/`)
1. Install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Configure `backend/.env` (see `backend/.env.example`):
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/event_ticket_booking
   JWT_SECRET=change-this-to-a-strong-secret
   JWT_EXPIRES_IN=7d
   NODE_ENV=development
   FRONTEND_URL=http://localhost:5173
   ```
3. Seed admin & sample data:
   ```bash
   npm run seed:admin
   npm run seed:data
   ```
4. Start the backend:
   ```bash
   npx tsx src/server.ts
   ```
   Production build: `npm run build && npm start`

### 2. Frontend (`frontend/`)
1. Install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Configure `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```
3. Start the frontend:
   ```bash
   npm run dev
   ```

---

## API Contracts

| Method | Route | Auth | Role | Description |
|---|---|---|---|---|
| GET | `/health` | Public | — | Health check (`{ status: "ok" }`) |
| POST | `/api/auth/register` | Public | — | Register a new user |
| POST | `/api/auth/login` | Public | — | Login and receive JWT |
| POST | `/api/auth/logout` | Public | — | Clear auth cookie |
| GET | `/api/events` | Public | — | List upcoming events sorted by date |
| GET | `/api/events/search` | Public | — | Search/filter events |
| GET | `/api/events/:id` | Public | — | Get full event details |
| POST | `/api/events` | JWT | Admin | Create an event |
| PUT | `/api/events/:id` | JWT | Admin | Update an event |
| DELETE | `/api/events/:id` | JWT | Admin | Delete an event |
| POST | `/api/events/:id/book` | JWT | Any | Book `{ tickets }` for an event |
| POST | `/api/events/:id/add-seats` | JWT | Admin | Add `{ seats }` to an event |
| GET | `/api/bookings/me` | JWT | Any | Get logged-in user's bookings |
| POST | `/api/bookings/:id/cancel` | JWT | Owner | Cancel a booking & restore seats |

---

## Test Report

- **Backend (`cd backend && npm test`):**
  - `7 passed, 7 total` test suites (`38 passed, 38 total` tests)
  - Covers health, auth (register/login/strong password/JWT middleware), events CRUD, event search, atomic booking & concurrency, and booking cancellation.
- **Frontend (`cd frontend && npx vitest run`):**
  - `2 passed, 2 total` test suites (`4 passed, 4 total` tests)
  - Covers `EventCard` (sold-out / started / available states) and `BookModal`.

---

## My AI Usage

- **Tools Used:** Antigravity (AI coding assistant)
- **How It Was Used:**
  - Guided the project step-by-step following a Red → Green → Refactor TDD workflow across Phases 0–7 (backend) and Parts 1–4 (frontend).
  - Generated initial boilerplate for Express routes, Mongoose models, Zod validation schemas, Jest/Supertest integration tests, and React + Tailwind components.
  - Assisted in debugging TypeScript `exactOptionalPropertyTypes` errors, CORS/cookie configuration, and Vercel serverless deployment setup.
- **Reflection:**
  - Using AI alongside strict TDD kept the codebase clean, well-tested, and easy to iterate on. Writing failing tests first ensured every business rule (atomic seat decrements, duplicate event codes, cancellation guards, and password strength) was verified before implementation.
