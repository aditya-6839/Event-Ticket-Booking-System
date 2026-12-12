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

export async function deleteEvent(id: string): Promise<void> {
  const deleted = await Event.findByIdAndDelete(id);
  if (!deleted) {
    throw new NotFoundError('Event not found');
  }
}
