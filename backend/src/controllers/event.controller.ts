import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import {
  createEvent,
  listUpcomingEvents,
  getEventById,
  searchEvents,
  updateEvent,
  deleteEvent,
} from '../services/event.service.js';
import { BadRequestError } from '../errors/AppError.js';

const categoryEnum = z.enum(['concert', 'conference', 'sports', 'theatre']);

const createEventSchema = z.object({
  code: z.string().trim().min(1, 'Event code is required'),
  name: z.string().trim().min(1, 'Event name is required'),
  description: z.string().trim().optional(),
  organizer: z.string().trim().optional(),
  imageUrl: z.string().trim().optional(),
  venue: z.string().trim().min(1, 'Venue is required'),
  category: categoryEnum,
  dateTime: z.coerce.date(),
  ticketPrice: z.number().min(0, 'Ticket price must be >= 0'),
  seatsAvailable: z.number().int().min(0, 'Seats available must be a non-negative integer'),
});

const updateEventSchema = createEventSchema.partial();

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = createEventSchema.safeParse(req.body);
    if (!parsed.success) {
      const message = parsed.error.issues.map((i) => i.message).join(', ');
      throw new BadRequestError(message, 'VALIDATION_ERROR');
    }

    const event = await createEvent({
      ...parsed.data,
      createdBy: req.user?.id,
    });
    res.status(201).json(event);
  } catch (error) {
    next(error);
  }
}

const searchEventsSchema = z.object({
  name: z.string().trim().min(1).optional(),
  venue: z.string().trim().min(1).optional(),
  category: categoryEnum.optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
});

export async function search(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = searchEventsSchema.safeParse(req.query);
    if (!parsed.success) {
      const message = parsed.error.issues.map((i) => i.message).join(', ');
      throw new BadRequestError(message, 'VALIDATION_ERROR');
    }

    const events = await searchEvents(parsed.data);
    res.status(200).json(events);
  } catch (error) {
    next(error);
  }
}

export async function list(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const events = await listUpcomingEvents();
    res.status(200).json(events);
  } catch (error) {
    next(error);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const event = await getEventById(String(req.params.id));
    res.status(200).json(event);
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = updateEventSchema.safeParse(req.body);
    if (!parsed.success) {
      const message = parsed.error.issues.map((i) => i.message).join(', ');
      throw new BadRequestError(message, 'VALIDATION_ERROR');
    }

    const event = await updateEvent(String(req.params.id), parsed.data);
    res.status(200).json(event);
  } catch (error) {
    next(error);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await deleteEvent(String(req.params.id));
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
