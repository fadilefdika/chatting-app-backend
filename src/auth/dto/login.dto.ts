import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    example: 'john_doe or user@example.com',
    description: 'Username or email address',
  })
  @IsString()
  identifier: string;

  @ApiProperty({ example: 'StrongPass123!', description: 'Account password' })
  @IsString()
  @MinLength(1)
  password: string;
}
