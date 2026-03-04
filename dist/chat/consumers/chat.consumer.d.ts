import { OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ConversationRepository } from '../repositories/conversation.repository';
import { MessageRepository } from '../repositories/message.repository';
import { ChatGateway } from '../gateways/chat.gateway';
export declare class ChatConsumer implements OnModuleInit {
    private readonly configService;
    private readonly conversationRepository;
    private readonly messageRepository;
    private readonly chatGateway;
    private readonly logger;
    private channelWrapper;
    constructor(configService: ConfigService, conversationRepository: ConversationRepository, messageRepository: MessageRepository, chatGateway: ChatGateway);
    onModuleInit(): Promise<void>;
    private handleMessage;
    private requeueWithDelay;
}
