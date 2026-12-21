import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type SessionDocument = HydratedDocument<Session>;

@Schema({ timestamps: true })
export class Session {
    @Prop({ required: true, default: '' })
    email: string;

    @Prop({ required: true, trim: true })
    ipAddress: string;

    @Prop({ trim: true, default: 'Unknown Device' })
    deviceName: string;
}

export const SessionSchema = SchemaFactory.createForClass(Session);

