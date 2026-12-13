import { Event, type IEvent, type EventCategory } from '../models/event.model.js';
import { ConflictError, NotFoundError } from '../errors/AppError.js';

export interface CreateEventInput {
  code: string;
  name: string;
  description?: string | undefined;
  organizer?: string | undefined;
  imageUrl?: string | undefined;
  venue: string;
  category: EventCategory;
  dateTime: Date;
  ticketPrice: number;
  seatsAvailable: number;
  createdBy?: string | undefined;
}

export interface UpdateEventInput {
  code?: string | undefined;
  name?: string | undefined;
  description?: string | undefined;
  organizer?: string | undefined;
  imageUrl?: string | undefined;
  venue?: string | undefined;
  category?: EventCategory | undefined;
  dateTime?: Date | undefined;
  ticketPrice?: number | undefined;
  seatsAvailable?: number | undefined;
}

export async function createEvent(input: CreateEventInput): Promise<IEvent> {
  const normalizedCode = input.code.toUpperCase().trim();
  const existing = await Event.findOne({ code: normalizedCode });
  if (existing) {
    throw new ConflictError('Event code already exists');
  }

  const { createdBy, description, organizer, imageUrl, ...rest } = input;
  return Event.create({
    ...rest,
    code: normalizedCode,
    ...(description !== undefined ? { description } : {}),
    ...(organizer !== undefined ? { organizer } : {}),
    ...(imageUrl !== undefined ? { imageUrl } : {}),
    ...(createdBy ? { createdBy } : {}),
  });
}

export async function listUpcomingEvents(): Promise<IEvent[]> {
  return Event.find({ dateTime: { $gt: new Date() } }).sort({ dateTime: 1 });
}

export async function getEventById(id: string): Promise<IEvent> {
  const event = await Event.findById(id);
  if (!event) {
    throw new NotFoundError('Event not found');
  }
  return event;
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
  name?: string | undefined;
  venue?: string | undefined;
  category?: EventCategory | undefined;
  startDate?: Date | undefined;
  endDate?: Date | undefined;
  minPrice?: number | undefined;
  maxPrice?: number | undefined;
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
