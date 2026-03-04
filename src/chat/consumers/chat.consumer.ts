import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as amqp from 'amqp-connection-manager';
import { ChannelWrapper } from 'amqp-connection-manager';
import * as amqplib from 'amqplib';
import { ConversationRepository } from '../repositories/conversation.repository';
import { MessageRepository } from '../repositories/message.repository';
import { ChatGateway } from '../gateways/chat.gateway';
import { CHAT_QUEUE } from '../producers/chat.producer';
import { SendMessagePayload } from '../interfaces/chat.interfaces';
import { MessageStatus } from '../schemas/message.schema';

/**
 * ChatConsumer — subscribes to RabbitMQ chat_queue and processes messages.
 *
 * Idempotency: Before inserting, checks if messageId already exists.
 *              Duplicate messages are acknowledged and silently skipped.
 *
 * Ordering: prefetch=1 ensures strict FIFO (one message processed at a time).
 *
 * Retry: On failure, message is republished with x-retry-count header.
 *        Max 3 retries with exponential back-off (2s, 4s, 6s).
 *        After 3 failures, message is dead-lettered (nack, requeue=false).
 */
@Injectable()
export class ChatConsumer implements OnModuleInit {
  private readonly logger = new Logger(ChatConsumer.name);
  private channelWrapper: ChannelWrapper;

  constructor(
    private readonly configService: ConfigService,
    private readonly conversationRepository: ConversationRepository,
    private readonly messageRepository: MessageRepository,
    private readonly chatGateway: ChatGateway,
  ) {}

  async onModuleInit(): Promise<void> {
    const url = this.configService.get<string>('rabbitmqUrl')!;
    const connection = amqp.connect([url]);

    connection.on('connect', () =>
      this.logger.log('ChatConsumer: Connected to RabbitMQ'),
    );
    connection.on('disconnect', ({ err }) =>
      this.logger.warn(`ChatConsumer: Disconnected — ${err?.message}`),
    );

    this.channelWrapper = connection.createChannel({
      setup: async (channel: amqplib.Channel) => {
        await channel.assertQueue(CHAT_QUEUE, { durable: true });
        await channel.prefetch(1); // Strict FIFO — one at a time
        await channel.consume(
          CHAT_QUEUE,
          (msg) => this.handleMessage(channel, msg),
          {
            noAck: false,
          },
        );
        this.logger.log('ChatConsumer listening on queue');
      },
    });
  }

  private async handleMessage(
    channel: amqplib.Channel,
    msg: amqplib.ConsumeMessage | null,
  ): Promise<void> {
    if (!msg) return;

    const retryCount =
      (msg.properties.headers?.['x-retry-count'] as number) ?? 0;
    let payload: SendMessagePayload;

    try {
      payload = JSON.parse(msg.content.toString()) as SendMessagePayload;
    } catch {
      this.logger.error('Failed to parse message — dead-lettering');
      channel.nack(msg, false, false);
      return;
    }

    try {
      // ── Idempotency Check ─────────────────────────────────────────────
      const isDuplicate = await this.messageRepository.existsByMessageId(
        payload.messageId,
      );
      if (isDuplicate) {
        this.logger.warn(`Duplicate messageId ${payload.messageId} — skipping`);
        channel.ack(msg);
        return;
      }

      // ── Find or Create Conversation ──────────────────────────────────
      const conversation = await this.conversationRepository.findOrCreate(
        payload.senderId,
        payload.receiverId,
      );
      const conversationId = (conversation._id ?? conversation).toString();

      // ── Persist Message ──────────────────────────────────────────────
      const message = await this.messageRepository.create({
        messageId: payload.messageId,
        conversationId:
          conversationId as unknown as import('mongoose').Types.ObjectId,
        senderId:
          payload.senderId as unknown as import('mongoose').Types.ObjectId,
        receiverId:
          payload.receiverId as unknown as import('mongoose').Types.ObjectId,
        content: payload.content,
        status: MessageStatus.SENT,
      });

      // ── Update Conversation Last Message ─────────────────────────────
      await this.conversationRepository.updateLastMessage(
        conversationId,
        payload.content,
      );

      // ── Emit to Receiver ──────────────────────────────────────────────
      const receiverSocketId = this.chatGateway.getSocketId(payload.receiverId);
      if (receiverSocketId) {
        this.chatGateway.server
          .to(receiverSocketId)
          .emit('message_received', message);
        await this.messageRepository.markAsDelivered(payload.messageId);
        this.chatGateway.server.to(receiverSocketId).emit('message_delivered', {
          messageId: payload.messageId,
          deliveredAt: new Date(),
        });
      }

      // ── Ack sender for UI confirmation ────────────────────────────────
      const senderSocketId = this.chatGateway.getSocketId(payload.senderId);
      if (senderSocketId) {
        this.chatGateway.server.to(senderSocketId).emit('message_sent_ack', {
          messageId: payload.messageId,
          _id: message._id,
          conversationId,
          createdAt: message.createdAt,
        });
      }

      this.logger.debug(`Message ${payload.messageId} saved and dispatched`);
      channel.ack(msg);
    } catch (err) {
      this.logger.error(
        `Failed to process message ${payload?.messageId}: ${(err as Error).message}`,
      );

      if (retryCount < 3) {
        void this.requeueWithDelay(payload!, retryCount + 1);
        channel.nack(msg, false, false);
      } else {
        this.logger.error(
          `Message ${payload?.messageId} exceeded max retries — dead-lettering`,
        );
        channel.nack(msg, false, false);
      }
    }
  }

  private async requeueWithDelay(
    payload: SendMessagePayload,
    attempt: number,
  ): Promise<void> {
    const delay = attempt * 2000;
    await new Promise((r) => setTimeout(r, delay));
    await this.channelWrapper.sendToQueue(
      CHAT_QUEUE,
      Buffer.from(JSON.stringify(payload)),
      {
        persistent: true,
        headers: { 'x-retry-count': attempt },
      },
    );
    this.logger.warn(
      `Requeued message ${payload.messageId} (attempt ${attempt})`,
    );
  }
}
