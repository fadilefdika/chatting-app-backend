import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ProfileDocument = Profile & Document;

export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
  OTHER = 'other',
  PREFER_NOT_TO_SAY = 'prefer_not_to_say',
}

@Schema({ timestamps: true, collection: 'profiles' })
export class Profile {
  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
    unique: true,
  })
  userId: Types.ObjectId;

  @Prop({ trim: true })
  name: string;

  @Prop({ enum: Object.values(Gender) })
  gender: string;

  @Prop()
  birthday: Date;

  @Prop()
  horoscope: string;

  @Prop()
  zodiac: string;

  @Prop({ min: 0, max: 300 })
  height: number;

  @Prop({ min: 0, max: 500 })
  weight: number;

  @Prop({ type: [String], default: [] })
  interests: string[];
}

export const ProfileSchema = SchemaFactory.createForClass(Profile);

ProfileSchema.index({ userId: 1 }, { unique: true });
