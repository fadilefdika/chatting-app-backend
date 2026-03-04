import { Injectable, Logger } from '@nestjs/common';
import { IMessageQueue } from '../../common/interfaces/message-queue.interface';
import { SendMessagePayload } from '../interfaces/chat.interfaces';
import { MessageStatus } from '../schemas/message.schema';
import { ConversationRepository } from '../repositories/conversation.repository';
import { MessageRepository } from '../repositories/message.repository';
import { ChatGateway } from '../gateways/chat.gateway';

/**
 * MockQueueService — in-process implementation of IMessageQueue.
 *
 * Used when USE_MOCK_QUEUE=true (local development without RabbitMQ).
 * Bypasses the broker entirely and directly calls the same save + emit logic
 * that the real ChatConsumer would execute.
 *
 * SOLID — Open/Closed: ChatService depends only on IMessageQueue,
 * so swapping this in requires zero changes outside this file + ChatModule.
 */
@Injectable()
export class MockQueueService implements IMessageQueue {
  private readonly logger = new Logger(MockQueueService.name);

  constructor(
    private readonly conversationRepository: ConversationRepository,
    private readonly messageRepository: MessageRepository,
    private readonly chatGateway: ChatGateway,
  ) {}

  async publish(payload: SendMessagePayload): Promise<void> {
    this.logger.warn(
      `[MOCK QUEUE] Processing message ${payload.messageId} in-process (no RabbitMQ)`,
    );

    // Idempotency guard — same as the real consumer
    const isDuplicate = await this.messageRepository.existsByMessageId(
      payload.messageId,
    );
    if (isDuplicate) {
      this.logger.warn(
        `[MOCK QUEUE] Duplicate messageId ${payload.messageId} — skipping`,
      );
      return;
    }

    const conversation = await this.conversationRepository.findOrCreate(
      payload.senderId,
      payload.receiverId,
    );
    const conversationId = (conversation._id ?? conversation).toString();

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

    await this.conversationRepository.updateLastMessage(
      conversationId,
      payload.content,
    );

    // Emit Socket events if receiver is online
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

    const senderSocketId = this.chatGateway.getSocketId(payload.senderId);
    if (senderSocketId) {
      this.chatGateway.server.to(senderSocketId).emit('message_sent_ack', {
        messageId: payload.messageId,
        _id: message._id,
        conversationId,
        createdAt: message.createdAt,
      });
    }
  }
}
