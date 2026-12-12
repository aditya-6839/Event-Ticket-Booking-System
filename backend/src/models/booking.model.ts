import mongoose, { Document, Schema } from 'mongoose';

export type BookingStatus = 'confirmed' | 'cancelled';

export interface IBooking extends Document {
  user: mongoose.Types.ObjectId;
  event: mongoose.Types.ObjectId;
  tickets: number;
  totalPrice: number;
  bookedAt: Date;
  status: BookingStatus;
  cancelledAt?: Date;
}

const bookingSchema = new Schema<IBooking>({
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

export const Booking = mongoose.model<IBooking>('Booking', bookingSchema);
