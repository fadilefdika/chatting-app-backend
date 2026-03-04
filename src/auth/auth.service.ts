import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UserRepository } from './repositories/user.repository';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { SafeUser, AuthResponse } from './interfaces/user.interface';

const BCRYPT_ROUNDS = 10;

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly userRepository: UserRepository,
    private readonly jwtService: JwtService,
  ) {}

  async register(
    dto: RegisterDto,
  ): Promise<{ user: SafeUser; accessToken: string }> {
    const [emailExists, usernameExists] = await Promise.all([
      this.userRepository.existsByEmail(dto.email),
      this.userRepository.existsByUsername(dto.username),
    ]);

    if (emailExists) throw new ConflictException('Email is already registered');
    if (usernameExists)
      throw new ConflictException('Username is already taken');

    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);

    const raw = await this.userRepository.create({
      email: dto.email.toLowerCase(),
      username: dto.username.toLowerCase(),
      passwordHash,
    });

    this.logger.log(`User registered: ${raw.username} (${raw.email})`);
    const accessToken = this.generateToken(
      raw._id.toString(),
      raw.username,
      raw.email,
    );
    const safeUser: SafeUser = {
      _id: raw._id.toString(),
      email: raw.email,
      username: raw.username,
    };
    return { user: safeUser, accessToken };
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const userDoc = await this.userRepository.findByIdentifier(dto.identifier);
    if (!userDoc) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordValid = await bcrypt.compare(
      dto.password,
      userDoc.passwordHash,
    );
    if (!passwordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    this.logger.log(`User logged in: ${userDoc.username}`);
    const id = (userDoc._id as unknown as { toString(): string }).toString();
    const accessToken = this.generateToken(id, userDoc.username, userDoc.email);
    const safeUser: SafeUser = {
      _id: id,
      email: userDoc.email,
      username: userDoc.username,
    };
    return { user: safeUser, accessToken };
  }

  private generateToken(sub: string, username: string, email: string): string {
    const payload: JwtPayload = { sub, username, email };
    return this.jwtService.sign(payload);
  }
}
