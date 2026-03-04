import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(dto: RegisterDto): Promise<{
        user: import("./interfaces/user.interface").SafeUser;
        accessToken: string;
    }>;
    login(dto: LoginDto): Promise<import("./interfaces/user.interface").AuthResponse>;
}
