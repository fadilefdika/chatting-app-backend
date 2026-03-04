import { Injectable, Logger } from '@nestjs/common';
import { IMessageQueue } from '../../common/interfaces/message-queue.interface';
import { ChatProducer } from '../producers/chat.producer';
import { SendMessagePayload } from '../interfaces/chat.interfaces';

/**
 * RabbitMQQueueService — production implementation of IMessageQueue.
 * Delegates to ChatProducer which publishes to the durable FIFO queue.
 * Used when USE_MOCK_QUEUE=false (default, Docker/production).
 */
@Injectable()
export class RabbitMQQueueService implements IMessageQueue {
  private readonly logger = new Logger(RabbitMQQueueService.name);

  constructor(private readonly chatProducer: ChatProducer) {}

  async publish(payload: SendMessagePayload): Promise<void> {
    await this.chatProducer.publish(payload);
    this.logger.debug(`Message ${payload.messageId} published to RabbitMQ`);
  }
}
