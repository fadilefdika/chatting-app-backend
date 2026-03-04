import { JwtService } from '@nestjs/jwt';
import { UserRepository } from './repositories/user.repository';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { SafeUser, AuthResponse } from './interfaces/user.interface';
export declare class AuthService {
    private readonly userRepository;
    private readonly jwtService;
    private readonly logger;
    constructor(userRepository: UserRepository, jwtService: JwtService);
    register(dto: RegisterDto): Promise<{
        user: SafeUser;
        accessToken: string;
    }>;
    login(dto: LoginDto): Promise<AuthResponse>;
    private generateToken;
}
