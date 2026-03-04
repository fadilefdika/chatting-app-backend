import { ConfigService } from '@nestjs/config';
import { SendMessagePayload } from '../interfaces/chat.interfaces';
export declare const CHAT_QUEUE = "chat_queue";
export declare class ChatProducer {
    private readonly configService;
    private readonly logger;
    private channelWrapper;
    constructor(configService: ConfigService);
    initialize(): Promise<void>;
    publish(payload: SendMessagePayload): Promise<void>;
}
