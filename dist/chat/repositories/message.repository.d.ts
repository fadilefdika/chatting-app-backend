import { Model } from 'mongoose';
import { Message, MessageDocument } from '../schemas/message.schema';
import { IMessage } from '../interfaces/chat.interfaces';
export declare class MessageRepository {
    private readonly messageModel;
    constructor(messageModel: Model<MessageDocument>);
    existsByMessageId(messageId: string): Promise<boolean>;
    create(data: Partial<Message>): Promise<IMessage>;
    findByConversation(conversationId: string, page: number, limit: number): Promise<{
        messages: IMessage[];
        total: number;
    }>;
    countUnread(conversationId: string, receiverId: string): Promise<number>;
    markAsDelivered(messageId: string): Promise<void>;
    markManyAsRead(messageIds: string[], receiverId: string): Promise<void>;
    softDelete(messageId: string, requesterId: string): Promise<boolean>;
}
