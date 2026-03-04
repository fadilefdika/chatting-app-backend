import { Model } from 'mongoose';
import { ConversationDocument } from '../schemas/conversation.schema';
import { IConversation } from '../interfaces/chat.interfaces';
export declare class ConversationRepository {
    private readonly conversationModel;
    constructor(conversationModel: Model<ConversationDocument>);
    findBetween(userAId: string, userBId: string): Promise<IConversation | null>;
    findOrCreate(userAId: string, userBId: string): Promise<IConversation>;
    updateLastMessage(conversationId: string, content: string): Promise<void>;
    findByUserId(userId: string, page: number, limit: number): Promise<IConversation[]>;
}
