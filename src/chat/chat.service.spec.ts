import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException, NotFoundException } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ConversationRepository } from './repositories/conversation.repository';
import { MessageRepository } from './repositories/message.repository';
import { ChatGateway } from './gateways/chat.gateway';
import { MESSAGE_QUEUE } from '../common/interfaces/message-queue.interface';

const mockConversationRepository = {
  findOrCreate: jest.fn(),
  findByUserId: jest.fn(),
  updateLastMessage: jest.fn(),
};

const mockMessageRepository = {
  findByConversation: jest.fn(),
  countUnread: jest.fn(),
  markManyAsRead: jest.fn(),
  softDelete: jest.fn(),
};

const mockMessageQueue = {
  publish: jest.fn(),
};

const mockChatGateway = {
  getOnlineUsers: jest.fn(),
  getSocketId: jest.fn(),
  server: { to: jest.fn().mockReturnThis(), emit: jest.fn() },
};

describe('ChatService', () => {
  let service: ChatService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ChatService,
        {
          provide: ConversationRepository,
          useValue: mockConversationRepository,
        },
        { provide: MessageRepository, useValue: mockMessageRepository },
        { provide: MESSAGE_QUEUE, useValue: mockMessageQueue },
        { provide: ChatGateway, useValue: mockChatGateway },
      ],
    }).compile();

    service = module.get<ChatService>(ChatService);
    jest.clearAllMocks();
  });

  describe('sendMessage()', () => {
    const senderId = 'sender-id';
    const dto = {
      messageId: '550e8400-e29b-41d4-a716-446655440000',
      receiverId: 'receiver-id',
      content: 'Hello!',
    };

    it('should find/create conversation then publish to queue', async () => {
      mockConversationRepository.findOrCreate.mockResolvedValue({
        _id: 'conv-id',
      });
      mockMessageQueue.publish.mockResolvedValue(undefined);

      const result = await service.sendMessage(senderId, dto);

      expect(mockConversationRepository.findOrCreate).toHaveBeenCalledWith(
        senderId,
        dto.receiverId,
      );
      expect(mockMessageQueue.publish).toHaveBeenCalledWith(
        expect.objectContaining({
          messageId: dto.messageId,
          senderId,
          receiverId: dto.receiverId,
          content: dto.content,
          conversationId: 'conv-id',
        }),
      );
      expect(result).toEqual({ messageId: dto.messageId, queued: true });
    });

    it('should throw UnauthorizedException when sending to self', async () => {
      await expect(
        service.sendMessage(senderId, { ...dto, receiverId: senderId }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should generate a UUID when messageId is not provided', async () => {
      mockConversationRepository.findOrCreate.mockResolvedValue({
        _id: 'conv-id',
      });
      mockMessageQueue.publish.mockResolvedValue(undefined);

      const { messageId } = await service.sendMessage(senderId, {
        ...dto,
        messageId: '' as unknown as string,
      });

      expect(messageId).toBeTruthy();
      expect(messageId).not.toBe('');
    });
  });

  describe('getMessages()', () => {
    it('should return paginated messages with unread count', async () => {
      const mockMessages = [{ _id: 'msg-1', content: 'Hi' }];
      mockMessageRepository.findByConversation.mockResolvedValue({
        messages: mockMessages,
        total: 1,
      });
      mockMessageRepository.countUnread.mockResolvedValue(1);

      const result = await service.getMessages('conv-id', 'user-id', {
        page: 1,
        limit: 20,
      });

      expect(result.messages).toEqual(mockMessages);
      expect(result.total).toBe(1);
      expect(result.unreadCount).toBe(1);
      expect(result.page).toBe(1);
    });
  });

  describe('deleteMessage()', () => {
    it('should return deleted:true when soft-delete succeeds', async () => {
      mockMessageRepository.softDelete.mockResolvedValue(true);
      const result = await service.deleteMessage('msg-id', 'requester-id');
      expect(result).toEqual({ deleted: true });
    });

    it('should throw NotFoundException when message not found or not owner', async () => {
      mockMessageRepository.softDelete.mockResolvedValue(false);
      await expect(
        service.deleteMessage('msg-id', 'other-user'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('markAsRead()', () => {
    it('should call markManyAsRead and return updated:true', async () => {
      mockMessageRepository.markManyAsRead.mockResolvedValue(undefined);
      const result = await service.markAsRead('user-id', {
        messageIds: ['m1', 'm2'],
      });
      expect(result).toEqual({ updated: true });
      expect(mockMessageRepository.markManyAsRead).toHaveBeenCalledWith(
        ['m1', 'm2'],
        'user-id',
      );
    });
  });

  describe('getOnlineUsers()', () => {
    it('should return online user list from gateway', () => {
      mockChatGateway.getOnlineUsers.mockReturnValue(['user-1', 'user-2']);
      const result = service.getOnlineUsers();
      expect(result).toEqual(['user-1', 'user-2']);
    });
  });
});
