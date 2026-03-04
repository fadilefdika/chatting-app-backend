import { InterestService } from './interest.service';
import { CreateInterestDto } from './dto/create-interest.dto';
export declare class InterestController {
    private readonly interestService;
    constructor(interestService: InterestService);
    findAll(): Promise<import("./schemas/interest.schema").Interest[]>;
    create(dto: CreateInterestDto): Promise<import("./schemas/interest.schema").Interest>;
}
