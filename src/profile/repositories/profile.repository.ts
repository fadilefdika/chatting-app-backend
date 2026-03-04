import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Profile, ProfileDocument } from '../schemas/profile.schema';

@Injectable()
export class ProfileRepository {
  constructor(
    @InjectModel(Profile.name)
    private readonly profileModel: Model<ProfileDocument>,
  ) {}

  async findByUserId(userId: string): Promise<Profile | null> {
    return this.profileModel.findOne({ userId }).lean<Profile>().exec();
  }

  async upsertByUserId(
    userId: string,
    data: Partial<Profile>,
  ): Promise<ProfileDocument> {
    return this.profileModel
      .findOneAndUpdate(
        { userId },
        { $set: data },
        { new: true, upsert: true, runValidators: true },
      )
      .exec() as Promise<ProfileDocument>;
  }

  async findAllExcluding(userId: string): Promise<Profile[]> {
    return this.profileModel
      .find({ userId: { $ne: userId } })
      .lean<Profile[]>()
      .exec() as Promise<Profile[]>;
  }
}
