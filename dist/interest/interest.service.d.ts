import { Model } from 'mongoose';
import { Interest, InterestDocument } from './schemas/interest.schema';
import { CreateInterestDto } from './dto/create-interest.dto';
export declare class InterestService {
    private readonly interestModel;
    constructor(interestModel: Model<InterestDocument>);
    findAll(): Promise<Interest[]>;
    create(dto: CreateInterestDto): Promise<Interest>;
}
