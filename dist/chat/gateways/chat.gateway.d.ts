import { OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { MessageRepository } from '../repositories/message.repository';
export declare class ChatGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
    private readonly jwtService;
    private readonly messageRepository;
    server: Server;
    private readonly logger;
    private readonly onlineUsers;
    constructor(jwtService: JwtService, messageRepository: MessageRepository);
    afterInit(): void;
    handleConnection(client: Socket): Promise<void>;
    handleDisconnect(client: Socket): void;
    handleTyping(client: Socket, data: {
        receiverId: string;
        conversationId: string;
        isTyping: boolean;
    }): void;
    handleMessagesRead(client: Socket, data: {
        messageIds: string[];
        senderId: string;
    }): Promise<void>;
    getSocketId(userId: string): string | undefined;
    isOnline(userId: string): boolean;
    private setOnline;
    private setOffline;
    getOnlineUsers(): string[];
}
