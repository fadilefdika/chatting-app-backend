import { ConversationRepository } from './repositories/conversation.repository';
import { MessageRepository } from './repositories/message.repository';
import { ChatGateway } from './gateways/chat.gateway';
import { SendMessageDto, GetMessagesDto, MarkReadDto } from './dto/chat.dto';
import { IConversation, MessagePage } from './interfaces/chat.interfaces';
import type { IMessageQueue } from '../common/interfaces/message-queue.interface';
export declare class ChatService {
    private readonly conversationRepository;
    private readonly messageRepository;
    private readonly messageQueue;
    private readonly chatGateway;
    constructor(conversationRepository: ConversationRepository, messageRepository: MessageRepository, messageQueue: IMessageQueue, chatGateway: ChatGateway);
    sendMessage(senderId: string, dto: SendMessageDto): Promise<{
        messageId: string;
        queued: boolean;
    }>;
    getMessages(conversationId: string, userId: string, query: GetMessagesDto): Promise<MessagePage>;
    getConversations(userId: string, page: number, limit: number): Promise<IConversation[]>;
    markAsRead(userId: string, dto: MarkReadDto): Promise<{
        updated: boolean;
    }>;
    deleteMessage(messageId: string, requesterId: string): Promise<{
        deleted: boolean;
    }>;
    getOnlineUsers(): string[];
}
