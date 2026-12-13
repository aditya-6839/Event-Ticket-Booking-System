import mongoose, { Document, Schema } from 'mongoose';

export type EventCategory = 'concert' | 'conference' | 'sports' | 'theatre';

export interface IEvent extends Document {
  code: string;
  name: string;
  description?: string;
  organizer?: string;
  imageUrl?: string;
  venue: string;
  category: EventCategory;
  dateTime: Date;
  ticketPrice: number;
  seatsAvailable: number;
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const eventSchema = new Schema<IEvent>(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    organizer: {
      type: String,
      trim: true,
      default: '',
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '',
    },
    venue: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: ['concert', 'conference', 'sports', 'theatre'],
    },
    dateTime: {
      type: Date,
      required: true,
    },
    ticketPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    seatsAvailable: {
      type: Number,
      required: true,
      min: 0,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

eventSchema.index({ dateTime: 1 });
eventSchema.index({ category: 1 });
eventSchema.index({ ticketPrice: 1 });

export const Event = mongoose.model<IEvent>('Event', eventSchema);
