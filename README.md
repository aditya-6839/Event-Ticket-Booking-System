# Event Ticket Booking System

A full-stack Event Ticket Booking System built with Node.js, TypeScript, Express, MongoDB (Mongoose), and React + Tailwind CSS, following Test-Driven Development (TDD).

## Project Structure

```
.
├── backend/        # Express + TypeScript + MongoDB REST API
├── frontend/       # React + TypeScript + Tailwind CSS SPA
├── prompts/        # Unedited AI chat history exports
└── README.md
```

## Backend Setup & Running Locally

1. **Install dependencies:**
   ```bash
   cd backend
   npm install
   ```
2. **Configure environment variables:**
   Copy `backend/.env.example` to `backend/.env` and update `MONGO_URI` and `JWT_SECRET` if needed:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/event_ticket_booking
   JWT_SECRET=change-this-to-a-strong-secret
   JWT_EXPIRES_IN=7d
   NODE_ENV=development
   ```
3. **Seed an Admin user:**
   ```bash
   npm run seed:admin
   ```
   *(Default: `admin@example.com` / `admin123456`, configurable via `ADMIN_EMAIL` and `ADMIN_PASSWORD`)*
4. **Start the server:**
   ```bash
   npx tsx src/server.ts
   ```
5. **Run tests & coverage:**
   ```bash
   npm test
   npm run test:coverage
   ```

## API Contracts

| Method | Route | Auth | Role | Description |
|---|---|---|---|---|
| GET | `/health` | Public | — | Health check (`{ status: "ok" }`) |
| POST | `/api/auth/register` | Public | — | Register a new user |
| POST | `/api/auth/login` | Public | — | Login and receive JWT |
| POST | `/api/events` | JWT | Admin | Create an event |
| GET | `/api/events` | JWT | Any | List upcoming events sorted by date |
| GET | `/api/events/search` | JWT | Any | Search/filter events (`name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice`) |
| PUT | `/api/events/:id` | JWT | Admin | Update an event |
| DELETE | `/api/events/:id` | JWT | Admin | Delete an event |
| POST | `/api/events/:id/book` | JWT | Any | Book `{ tickets }` for an event |
| POST | `/api/events/:id/add-seats` | JWT | Admin | Add `{ seats }` to an event |
| GET | `/api/bookings/me` | JWT | Any | Get logged-in user's bookings |
| POST | `/api/bookings/:id/cancel` | JWT | Owner | Cancel a booking & restore seats |

## Postman Verification

Import `backend/postman_collection.json` into Postman:
1. Run `POST /api/auth/login` (or `register`) and copy the returned `token` into the collection variable `token`.
2. Create an event with `POST /api/events` (using an admin token) and save its `_id` into `eventId`.
3. Book tickets with `POST /api/events/:id/book` and save `_id` into `bookingId`.
4. Test `GET /api/bookings/me` and `POST /api/bookings/:id/cancel`.

## My AI Usage
*(To be completed with tools used, how they were used, and reflection)*
