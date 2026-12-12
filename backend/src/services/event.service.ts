import { Event, type IEvent, type EventCategory } from '../models/event.model.js';
import { ConflictError, NotFoundError } from '../errors/AppError.js';

export interface CreateEventInput {
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  dateTime: Date;
  ticketPrice: number;
  seatsAvailable: number;
  createdBy?: string;
}

export interface UpdateEventInput {
  code?: string;
  name?: string;
  venue?: string;
  category?: EventCategory;
  dateTime?: Date;
  ticketPrice?: number;
  seatsAvailable?: number;
}

export async function createEvent(input: CreateEventInput): Promise<IEvent> {
  const normalizedCode = input.code.toUpperCase().trim();
  const existing = await Event.findOne({ code: normalizedCode });
  if (existing) {
    throw new ConflictError('Event code already exists');
  }

  return Event.create({
    ...input,
    code: normalizedCode,
  });
}

export async function listUpcomingEvents(): Promise<IEvent[]> {
  return Event.find({ dateTime: { $gt: new Date() } }).sort({ dateTime: 1 });
}

export async function updateEvent(id: string, input: UpdateEventInput): Promise<IEvent> {
  if (input.code) {
    const normalizedCode = input.code.toUpperCase().trim();
    const existing = await Event.findOne({ code: normalizedCode, _id: { $ne: id } });
    if (existing) {
      throw new ConflictError('Event code already exists');
    }
    input.code = normalizedCode;
  }

  const updated = await Event.findByIdAndUpdate(id, input, { new: true, runValidators: true });
  if (!updated) {
    throw new NotFoundError('Event not found');
  }
  return updated;
}

export interface SearchEventsFilter {
  name?: string;
  venue?: string;
  category?: EventCategory;
  startDate?: Date;
  endDate?: Date;
  minPrice?: number;
  maxPrice?: number;
}

export async function searchEvents(filter: SearchEventsFilter): Promise<IEvent[]> {
  const query: Record<string, unknown> = {};

  if (filter.name) {
    query.name = { $regex: filter.name, $options: 'i' };
  }
  if (filter.venue) {
    query.venue = { $regex: filter.venue, $options: 'i' };
  }
  if (filter.category) {
    query.category = filter.category;
  }
  if (filter.startDate || filter.endDate) {
    const dateFilter: Record<string, Date> = {};
    if (filter.startDate) dateFilter.$gte = filter.startDate;
    if (filter.endDate) dateFilter.$lte = filter.endDate;
    query.dateTime = dateFilter;
  }
  if (filter.minPrice !== undefined || filter.maxPrice !== undefined) {
    const priceFilter: Record<string, number> = {};
    if (filter.minPrice !== undefined) priceFilter.$gte = filter.minPrice;
    if (filter.maxPrice !== undefined) priceFilter.$lte = filter.maxPrice;
    query.ticketPrice = priceFilter;
  }

  return Event.find(query).sort({ dateTime: 1 });
}

export async function deleteEvent(id: string): Promise<void> {
  const deleted = await Event.findByIdAndDelete(id);
  if (!deleted) {
    throw new NotFoundError('Event not found');
  }
}
