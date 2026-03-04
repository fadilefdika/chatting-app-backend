import { ProfileService } from './profile.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
export declare class ProfileController {
    private readonly profileService;
    constructor(profileService: ProfileService);
    getProfile(user: {
        _id: string;
    }): Promise<import("./schemas/profile.schema").Profile>;
    updateProfile(user: {
        _id: string;
    }, dto: UpdateProfileDto): Promise<import("./schemas/profile.schema").Profile>;
    discoverProfiles(user: {
        _id: string;
    }): Promise<import("./schemas/profile.schema").Profile[]>;
}
