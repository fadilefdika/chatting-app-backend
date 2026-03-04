import { ProfileRepository } from './repositories/profile.repository';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { HoroscopeStrategy } from './strategies/horoscope.strategy';
import { ZodiacStrategy } from './strategies/zodiac.strategy';
import { Profile } from './schemas/profile.schema';
export declare class ProfileService {
    private readonly profileRepository;
    private readonly horoscopeStrategy;
    private readonly zodiacStrategy;
    constructor(profileRepository: ProfileRepository, horoscopeStrategy: HoroscopeStrategy, zodiacStrategy: ZodiacStrategy);
    getProfile(userId: string): Promise<Profile>;
    updateProfile(userId: string, dto: UpdateProfileDto): Promise<Profile>;
    getProfiles(currentUserId: string): Promise<Profile[]>;
}
