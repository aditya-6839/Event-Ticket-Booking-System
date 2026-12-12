import { type IEvent } from '../models/event.model.js';
import { type IBooking } from '../models/booking.model.js';
export declare function bookTickets(userId: string, eventId: string, tickets: number): Promise<IBooking>;
export declare function addSeatsToEvent(eventId: string, seats: number): Promise<IEvent>;
export declare function getMyBookings(userId: string): Promise<IBooking[]>;
export declare function cancelBooking(userId: string, bookingId: string): Promise<IBooking>;
//# sourceMappingURL=booking.service.d.ts.map