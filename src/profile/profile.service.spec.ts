import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ProfileService } from './profile.service';
import { ProfileRepository } from './repositories/profile.repository';
import { HoroscopeStrategy } from './strategies/horoscope.strategy';
import { ZodiacStrategy } from './strategies/zodiac.strategy';

const mockProfileRepository = {
  findByUserId: jest.fn(),
  upsertByUserId: jest.fn(),
};

describe('ProfileService', () => {
  let service: ProfileService;
  let profileRepo: typeof mockProfileRepository;
  let horoscope: HoroscopeStrategy;
  let zodiac: ZodiacStrategy;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProfileService,
        { provide: ProfileRepository, useValue: mockProfileRepository },
        HoroscopeStrategy,
        ZodiacStrategy,
      ],
    }).compile();

    service = module.get<ProfileService>(ProfileService);
    profileRepo = mockProfileRepository;
    horoscope = module.get<HoroscopeStrategy>(HoroscopeStrategy);
    zodiac = module.get<ZodiacStrategy>(ZodiacStrategy);
    jest.clearAllMocks();
  });

  describe('getProfile()', () => {
    it('should return profile when found', async () => {
      const mockProfile = { userId: 'user-1', name: 'John' };
      profileRepo.findByUserId.mockResolvedValue(mockProfile);
      const result = await service.getProfile('user-1');
      expect(result).toEqual(mockProfile);
    });

    it('should throw NotFoundException when profile does not exist', async () => {
      profileRepo.findByUserId.mockResolvedValue(null);
      await expect(service.getProfile('user-1')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('updateProfile()', () => {
    it('should update profile without birthday without calculating astrology', async () => {
      const mockDoc = { toObject: () => ({ name: 'Jane', height: 165 }) };
      profileRepo.upsertByUserId.mockResolvedValue(mockDoc);

      await service.updateProfile('user-1', { name: 'Jane', height: 165 });

      const saved = profileRepo.upsertByUserId.mock.calls[0][1];
      expect(saved.horoscope).toBeUndefined();
      expect(saved.zodiac).toBeUndefined();
    });

    it('should auto-calculate horoscope and zodiac when birthday is provided', async () => {
      const birthday = new Date('1990-03-21'); // Aries
      const mockDoc = {
        toObject: () => ({
          birthday,
          horoscope: 'Aries',
          zodiac: 'Horse',
        }),
      };
      profileRepo.upsertByUserId.mockResolvedValue(mockDoc);

      await service.updateProfile('user-1', { birthday });

      const saved = profileRepo.upsertByUserId.mock.calls[0][1];
      expect(saved.horoscope).toBe('Aries');
      expect(saved.zodiac).toBe('Horse'); // 1990 = Horse
    });

    it('should correctly compute horoscope for boundary date (Jan 19 = Capricorn)', async () => {
      const birthday = new Date('1995-01-19');
      const mockDoc = { toObject: () => ({}) };
      profileRepo.upsertByUserId.mockResolvedValue(mockDoc);

      await service.updateProfile('user-1', { birthday });

      const saved = profileRepo.upsertByUserId.mock.calls[0][1];
      expect(saved.horoscope).toBe('Capricorn');
    });
  });
});
