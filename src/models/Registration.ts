import mongoose, { Document, Schema } from 'mongoose';
import { IUser } from './User';
import { IEvent } from './Event';

export interface IRegistration extends Document {
  user: IUser['_id'];
  event: IEvent['_id'];
}

const RegistrationSchema: Schema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  event: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
}, { timestamps: true });

RegistrationSchema.index({ user: 1, event: 1 }, { unique: true });

export default mongoose.model<IRegistration>('Registration', RegistrationSchema);
