import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type InterestDocument = Interest & Document;

@Schema({ timestamps: true, collection: 'interests' })
export class Interest {
  @Prop({ required: true, unique: true, trim: true, lowercase: true })
  name: string;
}

export const InterestSchema = SchemaFactory.createForClass(Interest);
InterestSchema.index({ name: 1 }, { unique: true });
