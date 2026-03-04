import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsUUID, IsOptional, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class SendMessageDto {
  @ApiProperty({
    example: 'a1b2c3d4-...',
    description: 'Client-generated UUID for idempotency',
  })
  @IsUUID('4')
  messageId: string;

  @ApiProperty({
    example: '60f1b2c3d4e5f6a7b8c9d0e1',
    description: 'Recipient user ID',
  })
  @IsString()
  receiverId: string;

  @ApiProperty({ example: 'Hello, how are you?' })
  @IsString()
  content: string;
}

export class GetMessagesDto {
  @ApiPropertyOptional({ example: 1, description: 'Page number (1-based)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    example: 20,
    description: 'Number of messages per page (max 100)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;
}

export class MarkReadDto {
  @ApiProperty({
    example: ['id1', 'id2'],
    isArray: true,
    description: 'Message IDs to mark as read',
  })
  @IsString({ each: true })
  messageIds: string[];
}
