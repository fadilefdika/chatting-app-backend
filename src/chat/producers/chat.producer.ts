import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as amqp from 'amqp-connection-manager';
import { ChannelWrapper } from 'amqp-connection-manager';
import { SendMessagePayload } from '../interfaces/chat.interfaces';

export const CHAT_QUEUE = 'chat_queue';

/**
 * ChatProducer — publishes message payloads to RabbitMQ.
 * Uses amqp-connection-manager for auto-reconnection on broker restart.
 * Each message includes a UUID (messageId) for consumer-side idempotency.
 * Queue is durable and FIFO — no priority levels.
 */
@Injectable()
export class ChatProducer {
  private readonly logger = new Logger(ChatProducer.name);
  private channelWrapper: ChannelWrapper;

  constructor(private readonly configService: ConfigService) {}

  async initialize(): Promise<void> {
    const url = this.configService.get<string>('rabbitmqUrl')!;
    const connection = amqp.connect([url]);

    connection.on('connect', () =>
      this.logger.log('ChatProducer: Connected to RabbitMQ'),
    );
    connection.on('disconnect', ({ err }) =>
      this.logger.warn(
        `ChatProducer: Disconnected — ${err?.message ?? 'unknown reason'}`,
      ),
    );

    this.channelWrapper = connection.createChannel({
      json: false,
      setup: async (channel: import('amqplib').Channel) => {
        await channel.assertQueue(CHAT_QUEUE, { durable: true });
        this.logger.log(`Queue "${CHAT_QUEUE}" asserted`);
      },
    });
  }

  async publish(payload: SendMessagePayload): Promise<void> {
    const content = Buffer.from(JSON.stringify(payload));
    await this.channelWrapper.sendToQueue(CHAT_QUEUE, content, {
      persistent: true,
      contentType: 'application/json',
    });
    this.logger.debug(
      `Published message ${payload.messageId} to queue "${CHAT_QUEUE}"`,
    );
  }
}
