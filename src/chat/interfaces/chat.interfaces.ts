import { Types } from 'mongoose';
import { MessageStatus } from '../schemas/message.schema';
import type { SendMessagePayload } from '../../common/interfaces/message-queue.interface';

// Re-export for backward compat within chat module
export type { SendMessagePayload };

export interface IConversation {
  _id: string | Types.ObjectId;
  participants: Types.ObjectId[];
  lastMessage: string | null;
  lastMessageAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IMessage {
  _id: string | Types.ObjectId;
  messageId: string;
  conversationId: Types.ObjectId;
  senderId: Types.ObjectId;
  receiverId: Types.ObjectId;
  content: string;
  status: MessageStatus;
  deliveredAt: Date | null;
  readAt: Date | null;
  isDeleted: boolean;
  deletedAt: Date | null;
  createdAt: Date;
}

export interface MessagePage {
  messages: IMessage[];
  total: number;
  page: number;
  limit: number;
  unreadCount: number;
}
