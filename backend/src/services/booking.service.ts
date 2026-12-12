import { Event, type IEvent } from '../models/event.model.js';
import { Booking, type IBooking } from '../models/booking.model.js';
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from '../errors/AppError.js';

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

export async function getMyBookings(userId: string): Promise<IBooking[]> {
  return Booking.find({ user: userId }).populate('event').sort({ bookedAt: -1 });
}

export async function cancelBooking(userId: string, bookingId: string): Promise<IBooking> {
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    throw new NotFoundError('Booking not found');
  }
  if (String(booking.user) !== userId) {
    throw new ForbiddenError('You can only cancel your own bookings');
  }
  if (booking.status === 'cancelled') {
    throw new ConflictError('Booking is already cancelled');
  }

  const event = await Event.findById(booking.event);
  if (event && event.dateTime <= new Date()) {
    throw new BadRequestError('Cannot cancel booking after event has started');
  }

  const cancelled = await Booking.findOneAndUpdate(
    { _id: bookingId, user: userId, status: 'confirmed' },
    { $set: { status: 'cancelled', cancelledAt: new Date() } },
    { returnDocument: 'after' }
  );

  if (!cancelled) {
    throw new ConflictError('Booking is already cancelled');
  }

  await Event.findByIdAndUpdate(booking.event, {
    $inc: { seatsAvailable: booking.tickets },
  });

  return cancelled;
}
