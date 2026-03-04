import { Controller, Get, Put, Body, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ProfileService } from './profile.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('profile')
@ApiBearerAuth()
@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get()
  @ApiOperation({ summary: 'Get authenticated user profile' })
  @ApiResponse({ status: 200, description: 'Profile retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Profile not found' })
  getProfile(@CurrentUser() user: { _id: string }) {
    return this.profileService.getProfile(user._id);
  }

  @Put()
  @ApiOperation({
    summary:
      'Update authenticated user profile — birthday auto-calculates horoscope & zodiac',
  })
  @ApiResponse({ status: 200, description: 'Profile updated successfully' })
  updateProfile(
    @CurrentUser() user: { _id: string },
    @Body() dto: UpdateProfileDto,
  ) {
    return this.profileService.updateProfile(user._id, dto);
  }

  @Get('discover')
  @ApiOperation({ summary: 'Discover other user profiles' })
  @ApiResponse({
    status: 200,
    description: 'List of other user profiles retrieved successfully',
  })
  discoverProfiles(@CurrentUser() user: { _id: string }) {
    return this.profileService.getProfiles(user._id);
  }
}
