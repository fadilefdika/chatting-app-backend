import { OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ChatProducer } from './producers/chat.producer';
export declare class ChatModule implements OnModuleInit {
    private readonly configService;
    private readonly chatProducer;
    constructor(configService: ConfigService, chatProducer: ChatProducer);
    onModuleInit(): Promise<void>;
}
