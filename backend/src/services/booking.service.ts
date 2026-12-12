import { Event, type IEvent } from '../models/event.model.js';
import { Booking, type IBooking } from '../models/booking.model.js';
import { BadRequestError, NotFoundError } from '../errors/AppError.js';

export async function bookTickets(
  userId: string,
  eventId: string,
  tickets: number
): Promise<IBooking> {
  const now = new Date();
  const event = await Event.findOneAndUpdate(
    {
      _id: eventId,
      dateTime: { $gt: now },
      seatsAvailable: { $gte: tickets },
    },
    { $inc: { seatsAvailable: -tickets } },
    { returnDocument: 'after' }
  );

  if (!event) {
    const existing = await Event.findById(eventId);
    if (!existing) {
      throw new NotFoundError('Event not found');
    }
    if (existing.dateTime <= now) {
      throw new BadRequestError('Event has already started');
    }
    throw new BadRequestError('Not enough seats available');
  }

  try {
    return await Booking.create({
      user: userId,
      event: eventId,
      tickets,
      totalPrice: event.ticketPrice * tickets,
      bookedAt: now,
      status: 'confirmed',
    });
  } catch (error) {
    await Event.findByIdAndUpdate(eventId, { $inc: { seatsAvailable: tickets } });
    throw error;
  }
}

export async function addSeatsToEvent(eventId: string, seats: number): Promise<IEvent> {
  const updated = await Event.findByIdAndUpdate(
    eventId,
    { $inc: { seatsAvailable: seats } },
    { returnDocument: 'after' }
  );
  if (!updated) {
    throw new NotFoundError('Event not found');
  }
  return updated;
}
