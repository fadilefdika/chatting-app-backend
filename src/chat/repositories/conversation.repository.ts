import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Conversation,
  ConversationDocument,
} from '../schemas/conversation.schema';
import { IConversation } from '../interfaces/chat.interfaces';

@Injectable()
export class ConversationRepository {
  constructor(
    @InjectModel(Conversation.name)
    private readonly conversationModel: Model<ConversationDocument>,
  ) {}

  /**
   * Find existing 1-to-1 conversation between two users.
   * Both participant IDs are sorted before query to guarantee consistent hits
   * on the compound participants index.
   */
  async findBetween(
    userAId: string,
    userBId: string,
  ): Promise<IConversation | null> {
    const sorted = [userAId, userBId].sort();
    return this.conversationModel
      .findOne({ participants: { $all: sorted } })
      .select('-__v')
      .lean<IConversation>()
      .exec();
  }

  async findOrCreate(userAId: string, userBId: string): Promise<IConversation> {
    const sorted = [
      new Types.ObjectId(userAId),
      new Types.ObjectId(userBId),
    ].sort((a, b) => a.toString().localeCompare(b.toString()));

    const existing = await this.conversationModel
      .findOne({ participants: { $all: sorted } })
      .lean<IConversation>()
      .exec();

    if (existing) return existing;

    const created = await this.conversationModel.create({
      participants: sorted,
    });
    return created.toObject() as unknown as IConversation;
  }

  async updateLastMessage(
    conversationId: string,
    content: string,
  ): Promise<void> {
    await this.conversationModel.findByIdAndUpdate(conversationId, {
      lastMessage: content,
      lastMessageAt: new Date(),
    });
  }

  async findByUserId(
    userId: string,
    page: number,
    limit: number,
  ): Promise<IConversation[]> {
    return this.conversationModel
      .find({ participants: new Types.ObjectId(userId) })
      .sort({ lastMessageAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select('-__v')
      .lean<IConversation[]>()
      .exec();
  }
}
