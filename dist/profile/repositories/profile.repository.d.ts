import { Model } from 'mongoose';
import { Profile, ProfileDocument } from '../schemas/profile.schema';
export declare class ProfileRepository {
    private readonly profileModel;
    constructor(profileModel: Model<ProfileDocument>);
    findByUserId(userId: string): Promise<Profile | null>;
    upsertByUserId(userId: string, data: Partial<Profile>): Promise<ProfileDocument>;
    findAllExcluding(userId: string): Promise<Profile[]>;
}
