import { ChatService } from './chat.service';
import { SendMessageDto, GetMessagesDto, MarkReadDto } from './dto/chat.dto';
export declare class ChatController {
    private readonly chatService;
    constructor(chatService: ChatService);
    sendMessage(user: {
        _id: string;
    }, dto: SendMessageDto): Promise<{
        messageId: string;
        queued: boolean;
    }>;
    getConversations(user: {
        _id: string;
    }, page?: number, limit?: number): Promise<import("./interfaces/chat.interfaces").IConversation[]>;
    getMessages(user: {
        _id: string;
    }, conversationId: string, query: GetMessagesDto): Promise<import("./interfaces/chat.interfaces").MessagePage>;
    markAsRead(user: {
        _id: string;
    }, dto: MarkReadDto): Promise<{
        updated: boolean;
    }>;
    deleteMessage(user: {
        _id: string;
    }, messageId: string): Promise<{
        deleted: boolean;
    }>;
    getOnlineUsers(): string[];
}
