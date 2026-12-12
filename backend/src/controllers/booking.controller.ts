import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import {
  bookTickets,
  addSeatsToEvent,
  getMyBookings,
  cancelBooking,
} from '../services/booking.service.js';
import { BadRequestError } from '../errors/AppError.js';

const bookSchema = z.object({
  tickets: z.number().int('Tickets must be a whole number').min(1, 'Tickets must be at least 1'),
});

const addSeatsSchema = z.object({
  seats: z.number().int('Seats must be a whole number').min(1, 'Seats must be at least 1'),
});

export async function book(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = bookSchema.safeParse(req.body);
    if (!parsed.success) {
      const message = parsed.error.issues.map((i) => i.message).join(', ');
      throw new BadRequestError(message, 'VALIDATION_ERROR');
    }

    const booking = await bookTickets(req.user!.id, String(req.params.id), parsed.data.tickets);
    res.status(201).json(booking);
  } catch (error) {
    next(error);
  }
}

export async function addSeats(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = addSeatsSchema.safeParse(req.body);
    if (!parsed.success) {
      const message = parsed.error.issues.map((i) => i.message).join(', ');
      throw new BadRequestError(message, 'VALIDATION_ERROR');
    }

    const event = await addSeatsToEvent(String(req.params.id), parsed.data.seats);
    res.status(200).json(event);
  } catch (error) {
    next(error);
  }
}

export async function myBookings(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const bookings = await getMyBookings(req.user!.id);
    res.status(200).json(bookings);
  } catch (error) {
    next(error);
  }
}

export async function cancel(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const booking = await cancelBooking(req.user!.id, String(req.params.id));
    res.status(200).json(booking);
  } catch (error) {
    next(error);
  }
}
