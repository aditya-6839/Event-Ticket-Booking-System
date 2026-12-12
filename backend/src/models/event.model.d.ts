import mongoose, { Document } from 'mongoose';
export type EventCategory = 'concert' | 'conference' | 'sports' | 'theatre';
export interface IEvent extends Document {
    code: string;
    name: string;
    venue: string;
    category: EventCategory;
    dateTime: Date;
    ticketPrice: number;
    seatsAvailable: number;
    createdBy?: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}
export declare const Event: mongoose.Model<IEvent, {}, {}, {}, mongoose.Document<unknown, {}, IEvent, {}, mongoose.DefaultSchemaOptions> & IEvent & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}, any, IEvent & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}>;
//# sourceMappingURL=event.model.d.ts.map