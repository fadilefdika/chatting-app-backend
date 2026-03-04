import { Module, OnModuleInit } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';
import { ChatGateway } from './gateways/chat.gateway';
import { ChatProducer } from './producers/chat.producer';
import { ChatConsumer } from './consumers/chat.consumer';
import { MockQueueService } from './services/mock-queue.service';
import { RabbitMQQueueService } from './services/rabbitmq-queue.service';
import { ConversationRepository } from './repositories/conversation.repository';
import { MessageRepository } from './repositories/message.repository';
import {
  Conversation,
  ConversationSchema,
} from './schemas/conversation.schema';
import { Message, MessageSchema } from './schemas/message.schema';
import { AuthModule } from '../auth/auth.module';
import { MESSAGE_QUEUE } from '../common/interfaces/message-queue.interface';

/**
 * Dynamic IMessageQueue provider factory.
 *
 * When USE_MOCK_QUEUE=true → MockQueueService (no broker needed, local dev).
 * When USE_MOCK_QUEUE=false (default) → RabbitMQQueueService + real broker.
 *
 * ChatService only depends on the MESSAGE_QUEUE token — it never references
 * a concrete class, satisfying Dependency Inversion (SOLID D).
 */
const messageQueueProvider = {
  provide: MESSAGE_QUEUE,
  imports: [ConfigModule],
  inject: [
    ConfigService,
    ConversationRepository,
    MessageRepository,
    ChatGateway,
    ChatProducer,
  ],
  useFactory: (
    configService: ConfigService,
    conversationRepository: ConversationRepository,
    messageRepository: MessageRepository,
    chatGateway: ChatGateway,
    chatProducer: ChatProducer,
  ) => {
    const useMockQueue = configService.get<boolean>('useMockQueue');
    if (useMockQueue) {
      return new MockQueueService(
        conversationRepository,
        messageRepository,
        chatGateway,
      );
    }
    return new RabbitMQQueueService(chatProducer);
  },
};

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Conversation.name, schema: ConversationSchema },
      { name: Message.name, schema: MessageSchema },
    ]),
    AuthModule, // re-exports JwtModule for ChatGateway
  ],
  controllers: [ChatController],
  providers: [
    ConversationRepository,
    MessageRepository,
    ChatGateway,
    ChatProducer,
    ChatConsumer,
    MockQueueService,
    RabbitMQQueueService,
    messageQueueProvider,
    ChatService,
  ],
  exports: [ChatService],
})
export class ChatModule implements OnModuleInit {
  constructor(
    private readonly configService: ConfigService,
    private readonly chatProducer: ChatProducer,
  ) {}

  /**
   * Only initialize the real RabbitMQ connection when not in mock mode.
   * This prevents any connection attempt during local dev without a broker.
   */
  async onModuleInit(): Promise<void> {
    const useMockQueue = this.configService.get<boolean>('useMockQueue');
    if (!useMockQueue) {
      await this.chatProducer.initialize();
    }
  }
}
