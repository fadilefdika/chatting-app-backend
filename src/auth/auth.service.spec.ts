import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { UserRepository } from './repositories/user.repository';

const mockUserRepository = {
  existsByEmail: jest.fn(),
  existsByUsername: jest.fn(),
  create: jest.fn(),
  findByIdentifier: jest.fn(),
  findById: jest.fn(),
};

const mockJwtService = {
  sign: jest.fn().mockReturnValue('mock.jwt.token'),
};

describe('AuthService', () => {
  let service: AuthService;
  let userRepo: typeof mockUserRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UserRepository, useValue: mockUserRepository },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    userRepo = mockUserRepository;
    jest.clearAllMocks();
  });

  describe('register()', () => {
    const registerDto = {
      email: 'test@example.com',
      username: 'testuser',
      password: 'Password123!',
    };

    it('should register a new user and return accessToken', async () => {
      userRepo.existsByEmail.mockResolvedValue(false);
      userRepo.existsByUsername.mockResolvedValue(false);
      userRepo.create.mockResolvedValue({
        _id: 'user-id-123',
        email: 'test@example.com',
        username: 'testuser',
        passwordHash: 'hashed',
      });

      const result = await service.register(registerDto);

      expect(result.accessToken).toBe('mock.jwt.token');
      expect(result.user).not.toHaveProperty('passwordHash');
      expect(userRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          email: 'test@example.com',
          username: 'testuser',
        }),
      );
    });

    it('should throw ConflictException when email already exists', async () => {
      userRepo.existsByEmail.mockResolvedValue(true);
      userRepo.existsByUsername.mockResolvedValue(false);
      await expect(service.register(registerDto)).rejects.toThrow(
        ConflictException,
      );
    });

    it('should throw ConflictException when username already exists', async () => {
      userRepo.existsByEmail.mockResolvedValue(false);
      userRepo.existsByUsername.mockResolvedValue(true);
      await expect(service.register(registerDto)).rejects.toThrow(
        ConflictException,
      );
    });

    it('should hash the password before saving', async () => {
      userRepo.existsByEmail.mockResolvedValue(false);
      userRepo.existsByUsername.mockResolvedValue(false);
      userRepo.create.mockResolvedValue({
        _id: 'user-id-123',
        email: 'test@example.com',
        username: 'testuser',
        passwordHash: 'hashed',
      });

      await service.register(registerDto);
      const savedPayload = userRepo.create.mock.calls[0][0];
      expect(savedPayload.passwordHash).toBeDefined();
      const isHashed = await bcrypt.compare(
        'Password123!',
        savedPayload.passwordHash,
      );
      expect(isHashed).toBe(true);
    });
  });

  describe('login()', () => {
    it('should return accessToken on valid credentials', async () => {
      const hash = await bcrypt.hash('Password123!', 10);
      userRepo.findByIdentifier.mockResolvedValue({
        _id: 'user-id-123',
        email: 'test@example.com',
        username: 'testuser',
        passwordHash: hash,
        toObject: function () {
          return { ...this };
        },
      });

      const result = await service.login({
        identifier: 'testuser',
        password: 'Password123!',
      });

      expect(result.accessToken).toBe('mock.jwt.token');
      expect(result.user).not.toHaveProperty('passwordHash');
    });

    it('should throw UnauthorizedException when user not found', async () => {
      userRepo.findByIdentifier.mockResolvedValue(null);
      await expect(
        service.login({ identifier: 'nobody', password: 'pass' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException on wrong password', async () => {
      const hash = await bcrypt.hash('CorrectPassword', 10);
      userRepo.findByIdentifier.mockResolvedValue({
        passwordHash: hash,
        toObject: function () {
          return { ...this };
        },
      });
      await expect(
        service.login({ identifier: 'testuser', password: 'WrongPassword' }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
});
