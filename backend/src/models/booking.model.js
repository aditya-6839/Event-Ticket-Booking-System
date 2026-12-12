import mongoose, { Document, Schema } from 'mongoose';
const bookingSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    event: {
        type: Schema.Types.ObjectId,
        ref: 'Event',
        required: true,
    },
    tickets: {
        type: Number,
        required: true,
        min: 1,
    },
    totalPrice: {
        type: Number,
        required: true,
        min: 0,
    },
    bookedAt: {
        type: Date,
        required: true,
        default: Date.now,
    },
    status: {
        type: String,
        enum: ['confirmed', 'cancelled'],
        default: 'confirmed',
    },
    cancelledAt: {
        type: Date,
    },
});
bookingSchema.index({ user: 1, bookedAt: -1 });
bookingSchema.index({ event: 1 });
export const Booking = mongoose.model('Booking', bookingSchema);
//# sourceMappingURL=booking.model.js.map