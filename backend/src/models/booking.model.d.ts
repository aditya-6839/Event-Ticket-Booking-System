import mongoose, { Document } from 'mongoose';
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
export declare const Booking: mongoose.Model<IBooking, {}, {}, {}, mongoose.Document<unknown, {}, IBooking, {}, mongoose.DefaultSchemaOptions> & IBooking & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}, any, IBooking & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}>;
//# sourceMappingURL=booking.model.d.ts.map