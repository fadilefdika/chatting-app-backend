import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreateInterestDto {
  @ApiPropertyOptional({ example: 'gaming' })
  @IsString()
  name: string;
}
