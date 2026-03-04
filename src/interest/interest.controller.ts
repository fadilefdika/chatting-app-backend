import { Controller, Get, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { InterestService } from './interest.service';
import { CreateInterestDto } from './dto/create-interest.dto';

@ApiTags('interest')
@ApiBearerAuth()
@Controller('interests')
export class InterestController {
  constructor(private readonly interestService: InterestService) {}

  @Get()
  @ApiOperation({ summary: 'List all interests' })
  findAll() {
    return this.interestService.findAll();
  }

  @Post()
  @ApiOperation({ summary: 'Create an interest tag' })
  create(@Body() dto: CreateInterestDto) {
    return this.interestService.create(dto);
  }
}
