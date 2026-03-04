import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { SendMessageDto, GetMessagesDto, MarkReadDto } from './dto/chat.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('chat')
@ApiBearerAuth()
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('messages')
  @ApiOperation({
    summary: 'Send a message (enqueued via RabbitMQ for reliable delivery)',
  })
  @ApiResponse({ status: 201, description: 'Message queued successfully' })
  sendMessage(
    @CurrentUser() user: { _id: string },
    @Body() dto: SendMessageDto,
  ) {
    return this.chatService.sendMessage(user._id, dto);
  }

  @Get('conversations')
  @ApiOperation({
    summary: 'List all conversations for the authenticated user',
  })
  getConversations(
    @CurrentUser() user: { _id: string },
    @Query('page') page = 1,
    @Query('limit') limit = 20,
  ) {
    return this.chatService.getConversations(user._id, +page, +limit);
  }

  @Get('conversations/:conversationId/messages')
  @ApiOperation({ summary: 'Get paginated messages for a conversation' })
  @ApiParam({ name: 'conversationId', description: 'Conversation MongoDB ID' })
  getMessages(
    @CurrentUser() user: { _id: string },
    @Param('conversationId') conversationId: string,
    @Query() query: GetMessagesDto,
  ) {
    return this.chatService.getMessages(conversationId, user._id, query);
  }

  @Post('messages/read')
  @ApiOperation({ summary: 'Mark messages as read' })
  markAsRead(@CurrentUser() user: { _id: string }, @Body() dto: MarkReadDto) {
    return this.chatService.markAsRead(user._id, dto);
  }

  @Delete('messages/:messageId')
  @ApiOperation({ summary: 'Soft-delete a message (sender only)' })
  @ApiParam({ name: 'messageId', description: 'Message MongoDB ID' })
  deleteMessage(
    @CurrentUser() user: { _id: string },
    @Param('messageId') messageId: string,
  ) {
    return this.chatService.deleteMessage(messageId, user._id);
  }

  @Get('online-users')
  @ApiOperation({ summary: 'Get list of currently online user IDs' })
  getOnlineUsers() {
    return this.chatService.getOnlineUsers();
  }
}
