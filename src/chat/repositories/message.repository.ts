import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Message,
  MessageDocument,
  MessageStatus,
} from '../schemas/message.schema';
import { IMessage } from '../interfaces/chat.interfaces';

@Injectable()
export class MessageRepository {
  constructor(
    @InjectModel(Message.name)
    private readonly messageModel: Model<MessageDocument>,
  ) {}

  async existsByMessageId(messageId: string): Promise<boolean> {
    return !!(await this.messageModel.exists({ messageId }));
  }

  async create(data: Partial<Message>): Promise<IMessage> {
    const msg = new this.messageModel(data);
    const saved = await msg.save();
    return saved.toObject() as unknown as IMessage;
  }

  /**
   * Paginated message history.
   * Uses compound index (conversationId, createdAt -1).
   * .lean() + projection for maximum read performance.
   */
  async findByConversation(
    conversationId: string,
    page: number,
    limit: number,
  ): Promise<{ messages: IMessage[]; total: number }> {
    const filter = {
      conversationId: new Types.ObjectId(conversationId),
      isDeleted: false,
    };

    const [messages, total] = await Promise.all([
      this.messageModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select('-__v -isDeleted -deletedAt')
        .lean<IMessage[]>()
        .exec(),
      this.messageModel.countDocuments(filter),
    ]);

    return { messages, total };
  }

  async countUnread(
    conversationId: string,
    receiverId: string,
  ): Promise<number> {
    return this.messageModel.countDocuments({
      conversationId: new Types.ObjectId(conversationId),
      receiverId: new Types.ObjectId(receiverId),
      status: { $in: [MessageStatus.SENT, MessageStatus.DELIVERED] },
    });
  }

  async markAsDelivered(messageId: string): Promise<void> {
    await this.messageModel.findOneAndUpdate(
      { messageId, status: MessageStatus.SENT },
      { $set: { status: MessageStatus.DELIVERED, deliveredAt: new Date() } },
    );
  }

  async markManyAsRead(
    messageIds: string[],
    receiverId: string,
  ): Promise<void> {
    await this.messageModel.updateMany(
      {
        _id: { $in: messageIds.map((id) => new Types.ObjectId(id)) },
        receiverId: new Types.ObjectId(receiverId),
        status: { $ne: MessageStatus.READ },
      },
      { $set: { status: MessageStatus.READ, readAt: new Date() } },
    );
  }

  async softDelete(messageId: string, requesterId: string): Promise<boolean> {
    const result = await this.messageModel.findOneAndUpdate(
      {
        _id: new Types.ObjectId(messageId),
        senderId: new Types.ObjectId(requesterId),
        isDeleted: false,
      },
      { $set: { isDeleted: true, deletedAt: new Date() } },
    );
    return !!result;
  }
}
