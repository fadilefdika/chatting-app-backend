import { Types } from 'mongoose';

export interface SendMessagePayload {
  messageId: string;
  conversationId?: string;
  senderId: string;
  receiverId: string;
  content: string;
}

/**
 * IMessageQueue — abstraction over the message transport layer.
 *
 * SOLID: Open/Closed Principle — new queue implementations (Redis Streams, SQS)
 * can be added without modifying ChatService or ChatModule.
 *
 * Two concrete implementations:
 *  - RabbitMQQueueService  → production / Docker mode
 *  - MockQueueService      → local development (USE_MOCK_QUEUE=true)
 */
export interface IMessageQueue {
  publish(payload: SendMessagePayload): Promise<void>;
}

export const MESSAGE_QUEUE = Symbol('IMessageQueue');
