import { IMessageQueue } from '../../common/interfaces/message-queue.interface';
import { ChatProducer } from '../producers/chat.producer';
import { SendMessagePayload } from '../interfaces/chat.interfaces';
export declare class RabbitMQQueueService implements IMessageQueue {
    private readonly chatProducer;
    private readonly logger;
    constructor(chatProducer: ChatProducer);
    publish(payload: SendMessagePayload): Promise<void>;
}
