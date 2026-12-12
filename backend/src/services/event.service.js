import { Event } from '../models/event.model.js';
import { ConflictError, NotFoundError } from '../errors/AppError.js';
export async function createEvent(input) {
    const normalizedCode = input.code.toUpperCase().trim();
    const existing = await Event.findOne({ code: normalizedCode });
    if (existing) {
        throw new ConflictError('Event code already exists');
    }
    const { createdBy, ...rest } = input;
    return Event.create({
        ...rest,
        code: normalizedCode,
        ...(createdBy ? { createdBy } : {}),
    });
}
export async function listUpcomingEvents() {
    return Event.find({ dateTime: { $gt: new Date() } }).sort({ dateTime: 1 });
}
export async function updateEvent(id, input) {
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
export async function searchEvents(filter) {
    const query = {};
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
        const dateFilter = {};
        if (filter.startDate)
            dateFilter.$gte = filter.startDate;
        if (filter.endDate)
            dateFilter.$lte = filter.endDate;
        query.dateTime = dateFilter;
    }
    if (filter.minPrice !== undefined || filter.maxPrice !== undefined) {
        const priceFilter = {};
        if (filter.minPrice !== undefined)
            priceFilter.$gte = filter.minPrice;
        if (filter.maxPrice !== undefined)
            priceFilter.$lte = filter.maxPrice;
        query.ticketPrice = priceFilter;
    }
    return Event.find(query).sort({ dateTime: 1 });
}
export async function deleteEvent(id) {
    const deleted = await Event.findByIdAndDelete(id);
    if (!deleted) {
        throw new NotFoundError('Event not found');
    }
}
//# sourceMappingURL=event.service.js.map