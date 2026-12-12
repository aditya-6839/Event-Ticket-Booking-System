import { type IEvent, type EventCategory } from '../models/event.model.js';
export interface CreateEventInput {
    code: string;
    name: string;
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
    venue?: string | undefined;
    category?: EventCategory | undefined;
    dateTime?: Date | undefined;
    ticketPrice?: number | undefined;
    seatsAvailable?: number | undefined;
}
export declare function createEvent(input: CreateEventInput): Promise<IEvent>;
export declare function listUpcomingEvents(): Promise<IEvent[]>;
export declare function updateEvent(id: string, input: UpdateEventInput): Promise<IEvent>;
export interface SearchEventsFilter {
    name?: string | undefined;
    venue?: string | undefined;
    category?: EventCategory | undefined;
    startDate?: Date | undefined;
    endDate?: Date | undefined;
    minPrice?: number | undefined;
    maxPrice?: number | undefined;
}
export declare function searchEvents(filter: SearchEventsFilter): Promise<IEvent[]>;
export declare function deleteEvent(id: string): Promise<void>;
//# sourceMappingURL=event.service.d.ts.map