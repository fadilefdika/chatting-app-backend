import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Interest, InterestDocument } from './schemas/interest.schema';
import { CreateInterestDto } from './dto/create-interest.dto';

@Injectable()
export class InterestService {
  constructor(
    @InjectModel(Interest.name)
    private readonly interestModel: Model<InterestDocument>,
  ) {}

  async findAll(): Promise<Interest[]> {
    return this.interestModel.find().lean<Interest[]>().exec();
  }

  async create(dto: CreateInterestDto): Promise<Interest> {
    const interest = new this.interestModel(dto);
    return (await interest.save()).toObject() as Interest;
  }
}
