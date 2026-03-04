import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { MessageRepository } from '../repositories/message.repository';

/**
 * ChatGateway — handles real-time events over Socket.io.
 *
 * Online user tracking uses an in-memory HashMap (Map<userId, socketId>).
 *
 * ⚠️  SCALING NOTE:
 * In a single-node deployment, this in-memory Map works perfectly.
 * For HORIZONTAL SCALING (multiple Node processes / containers):
 *   1. Install `@socket.io/redis-adapter` and `ioredis`.
 *   2. Replace the default adapter:
 *        const redisClient = createClient({ url: process.env.REDIS_URL });
 *        io.adapter(createAdapter(redisClient, redisClient.duplicate()));
 *   3. Move the onlineUsers Map to Redis (use HSET/HGET).
 *   This ensures socket events and user presence are shared across all instances.
 *
 * The gateway is structured to make this migration trivial:
 *   - All online-user access is through getSocketId() / setOnline() / setOffline().
 *   - Replace those methods with Redis calls and everything else stays the same.
 */
@WebSocketGateway({
  namespace: '/chat',
  cors: { origin: '*' },
})
export class ChatGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(ChatGateway.name);

  /**
   * Online user HashMap: userId → socketId
   * O(1) lookup for emit-to-specific-user pattern.
   */
  private readonly onlineUsers = new Map<string, string>();

  constructor(
    private readonly jwtService: JwtService,
    private readonly messageRepository: MessageRepository,
  ) {}

  afterInit() {
    this.logger.log('ChatGateway initialized');
  }

  async handleConnection(client: Socket): Promise<void> {
    try {
      const token =
        client.handshake.auth?.token ||
        client.handshake.headers?.authorization?.replace('Bearer ', '');

      if (!token) throw new Error('No token provided');

      const payload = this.jwtService.verify<{ sub: string }>(token);
      const userId = payload.sub;

      client.data.userId = userId;
      this.setOnline(userId, client.id);
      this.logger.log(`User ${userId} connected (socket: ${client.id})`);

      // Join personal room for targeted emits
      void client.join(`user:${userId}`);
    } catch (err) {
      this.logger.warn(`Socket connection rejected: ${(err as Error).message}`);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket): void {
    const userId = client.data.userId as string | undefined;
    if (userId) {
      this.setOffline(userId);
      this.logger.log(`User ${userId} disconnected`);
    }
  }

  /** Typing indicator — broadcast to receiver if online */
  @SubscribeMessage('typing')
  handleTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: { receiverId: string; conversationId: string; isTyping: boolean },
  ) {
    const receiverSocketId = this.getSocketId(data.receiverId);
    if (receiverSocketId) {
      this.server.to(receiverSocketId).emit('user_typing', {
        senderId: client.data.userId,
        conversationId: data.conversationId,
        isTyping: data.isTyping,
      });
    }
  }

  /** Read receipt — client emits when messages are viewed */
  @SubscribeMessage('messages_read')
  async handleMessagesRead(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { messageIds: string[]; senderId: string },
  ) {
    const readerId = client.data.userId as string;
    await this.messageRepository.markManyAsRead(data.messageIds, readerId);

    // Notify original sender that their messages were read
    const senderSocketId = this.getSocketId(data.senderId);
    if (senderSocketId) {
      this.server.to(senderSocketId).emit('messages_read_ack', {
        messageIds: data.messageIds,
        readAt: new Date(),
        readBy: readerId,
      });
    }
  }

  // ── Online User HashMap Methods ──────────────────────────────────────────
  // Extracted into dedicated methods to facilitate Redis migration (see note above)

  getSocketId(userId: string): string | undefined {
    return this.onlineUsers.get(userId);
  }

  isOnline(userId: string): boolean {
    return this.onlineUsers.has(userId);
  }

  private setOnline(userId: string, socketId: string): void {
    this.onlineUsers.set(userId, socketId);
  }

  private setOffline(userId: string): void {
    this.onlineUsers.delete(userId);
  }

  getOnlineUsers(): string[] {
    return Array.from(this.onlineUsers.keys());
  }
}
