import {
  Injectable,
  Inject,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { ConversationRepository } from './repositories/conversation.repository';
import { MessageRepository } from './repositories/message.repository';
import { ChatGateway } from './gateways/chat.gateway';
import { SendMessageDto, GetMessagesDto, MarkReadDto } from './dto/chat.dto';
import { IConversation, MessagePage } from './interfaces/chat.interfaces';
import type { IMessageQueue } from '../common/interfaces/message-queue.interface';
import { MESSAGE_QUEUE } from '../common/interfaces/message-queue.interface';

@Injectable()
export class ChatService {
  constructor(
    private readonly conversationRepository: ConversationRepository,
    private readonly messageRepository: MessageRepository,
    @Inject(MESSAGE_QUEUE) private readonly messageQueue: IMessageQueue,
    private readonly chatGateway: ChatGateway,
  ) {}

  /** Send message: validate → find/create conversation → publish to queue (real or mock) */
  async sendMessage(
    senderId: string,
    dto: SendMessageDto,
  ): Promise<{ messageId: string; queued: boolean }> {
    if (senderId === dto.receiverId) {
      throw new UnauthorizedException('Cannot send a message to yourself');
    }

    const messageId = dto.messageId || uuidv4();

    // Pre-create conversation so conversationId is always in payload
    const conversation = await this.conversationRepository.findOrCreate(
      senderId,
      dto.receiverId,
    );
    const conversationId = (conversation._id ?? conversation).toString();

    await this.messageQueue.publish({
      messageId,
      conversationId,
      senderId,
      receiverId: dto.receiverId,
      content: dto.content,
    });

    return { messageId, queued: true };
  }

  /** Get paginated message history for a conversation */
  async getMessages(
    conversationId: string,
    userId: string,
    query: GetMessagesDto,
  ): Promise<MessagePage> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const { messages, total } = await this.messageRepository.findByConversation(
      conversationId,
      page,
      limit,
    );
    const unreadCount = await this.messageRepository.countUnread(
      conversationId,
      userId,
    );
    return { messages, total, page, limit, unreadCount };
  }

  /** Get all conversations for a user (paginated) */
  async getConversations(
    userId: string,
    page: number,
    limit: number,
  ): Promise<IConversation[]> {
    return this.conversationRepository.findByUserId(userId, page, limit);
  }

  /** Mark messages as read */
  async markAsRead(
    userId: string,
    dto: MarkReadDto,
  ): Promise<{ updated: boolean }> {
    await this.messageRepository.markManyAsRead(dto.messageIds, userId);
    return { updated: true };
  }

  /** Soft delete a message (sender only) */
  async deleteMessage(
    messageId: string,
    requesterId: string,
  ): Promise<{ deleted: boolean }> {
    const deleted = await this.messageRepository.softDelete(
      messageId,
      requesterId,
    );
    if (!deleted) {
      throw new NotFoundException(
        'Message not found or you are not the sender',
      );
    }
    return { deleted: true };
  }

  /** Get currently online user IDs */
  getOnlineUsers(): string[] {
    return this.chatGateway.getOnlineUsers();
  }
}
