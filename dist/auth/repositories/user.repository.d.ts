import { Model } from 'mongoose';
import { User, UserDocument } from '../schemas/user.schema';
export declare class UserRepository {
    private readonly userModel;
    constructor(userModel: Model<UserDocument>);
    findById(id: string): Promise<UserDocument | null>;
    findByEmail(email: string): Promise<UserDocument | null>;
    findByUsername(username: string): Promise<UserDocument | null>;
    findByIdentifier(identifier: string): Promise<UserDocument | null>;
    create(data: Partial<User>): Promise<UserDocument>;
    existsByEmail(email: string): Promise<boolean>;
    existsByUsername(username: string): Promise<boolean>;
}
