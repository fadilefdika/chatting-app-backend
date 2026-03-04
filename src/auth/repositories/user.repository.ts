import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../schemas/user.schema';

@Injectable()
export class UserRepository {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async findById(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email: email.toLowerCase() }).exec();
  }

  async findByUsername(username: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ username: username.toLowerCase() }).exec();
  }

  async findByIdentifier(identifier: string): Promise<UserDocument | null> {
    const lower = identifier.toLowerCase();
    return this.userModel
      .findOne({ $or: [{ email: lower }, { username: lower }] })
      .exec();
  }

  async create(data: Partial<User>): Promise<UserDocument> {
    const created = new this.userModel(data);
    return created.save();
  }

  async existsByEmail(email: string): Promise<boolean> {
    return !!(await this.userModel.exists({ email: email.toLowerCase() }));
  }

  async existsByUsername(username: string): Promise<boolean> {
    return !!(await this.userModel.exists({
      username: username.toLowerCase(),
    }));
  }
}
