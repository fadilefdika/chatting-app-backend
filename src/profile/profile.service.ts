import { Injectable, NotFoundException } from '@nestjs/common';
import { ProfileRepository } from './repositories/profile.repository';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { HoroscopeStrategy } from './strategies/horoscope.strategy';
import { ZodiacStrategy } from './strategies/zodiac.strategy';
import { Profile } from './schemas/profile.schema';

@Injectable()
export class ProfileService {
  constructor(
    private readonly profileRepository: ProfileRepository,
    private readonly horoscopeStrategy: HoroscopeStrategy,
    private readonly zodiacStrategy: ZodiacStrategy,
  ) {}

  async getProfile(userId: string): Promise<Profile> {
    const profile = await this.profileRepository.findByUserId(userId);
    if (!profile) {
      throw new NotFoundException(
        'Profile not found. Please complete your profile first.',
      );
    }
    return profile;
  }

  async updateProfile(userId: string, dto: UpdateProfileDto): Promise<Profile> {
    const update: Partial<Profile> = { ...dto };

    // Auto-calculate horoscope and zodiac when birthday is provided
    if (dto.birthday) {
      const birthdate = new Date(dto.birthday);
      update.horoscope = this.horoscopeStrategy.calculate(birthdate);
      update.zodiac = this.zodiacStrategy.calculate(birthdate.getFullYear());
    }

    const updated = await this.profileRepository.upsertByUserId(userId, update);
    return updated.toObject() as Profile;
  }

  async getProfiles(currentUserId: string): Promise<Profile[]> {
    return this.profileRepository.findAllExcluding(currentUserId);
  }
}
