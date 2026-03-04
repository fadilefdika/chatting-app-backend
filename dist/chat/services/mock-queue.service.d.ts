import { IMessageQueue } from '../../common/interfaces/message-queue.interface';
import { SendMessagePayload } from '../interfaces/chat.interfaces';
import { ConversationRepository } from '../repositories/conversation.repository';
import { MessageRepository } from '../repositories/message.repository';
import { ChatGateway } from '../gateways/chat.gateway';
export declare class MockQueueService implements IMessageQueue {
    private readonly conversationRepository;
    private readonly messageRepository;
    private readonly chatGateway;
    private readonly logger;
    constructor(conversationRepository: ConversationRepository, messageRepository: MessageRepository, chatGateway: ChatGateway);
    publish(payload: SendMessagePayload): Promise<void>;
}
