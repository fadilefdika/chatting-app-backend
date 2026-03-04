"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var ChatGateway_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const message_repository_1 = require("../repositories/message.repository");
let ChatGateway = ChatGateway_1 = class ChatGateway {
    jwtService;
    messageRepository;
    server;
    logger = new common_1.Logger(ChatGateway_1.name);
    onlineUsers = new Map();
    constructor(jwtService, messageRepository) {
        this.jwtService = jwtService;
        this.messageRepository = messageRepository;
    }
    afterInit() {
        this.logger.log('ChatGateway initialized');
    }
    async handleConnection(client) {
        try {
            const token = client.handshake.auth?.token ||
                client.handshake.headers?.authorization?.replace('Bearer ', '');
            if (!token)
                throw new Error('No token provided');
            const payload = this.jwtService.verify(token);
            const userId = payload.sub;
            client.data.userId = userId;
            this.setOnline(userId, client.id);
            this.logger.log(`User ${userId} connected (socket: ${client.id})`);
            void client.join(`user:${userId}`);
        }
        catch (err) {
            this.logger.warn(`Socket connection rejected: ${err.message}`);
            client.disconnect();
        }
    }
    handleDisconnect(client) {
        const userId = client.data.userId;
        if (userId) {
            this.setOffline(userId);
            this.logger.log(`User ${userId} disconnected`);
        }
    }
    handleTyping(client, data) {
        const receiverSocketId = this.getSocketId(data.receiverId);
        if (receiverSocketId) {
            this.server.to(receiverSocketId).emit('user_typing', {
                senderId: client.data.userId,
                conversationId: data.conversationId,
                isTyping: data.isTyping,
            });
        }
    }
    async handleMessagesRead(client, data) {
        const readerId = client.data.userId;
        await this.messageRepository.markManyAsRead(data.messageIds, readerId);
        const senderSocketId = this.getSocketId(data.senderId);
        if (senderSocketId) {
            this.server.to(senderSocketId).emit('messages_read_ack', {
                messageIds: data.messageIds,
                readAt: new Date(),
                readBy: readerId,
            });
        }
    }
    getSocketId(userId) {
        return this.onlineUsers.get(userId);
    }
    isOnline(userId) {
        return this.onlineUsers.has(userId);
    }
    setOnline(userId, socketId) {
        this.onlineUsers.set(userId, socketId);
    }
    setOffline(userId) {
        this.onlineUsers.delete(userId);
    }
    getOnlineUsers() {
        return Array.from(this.onlineUsers.keys());
    }
};
exports.ChatGateway = ChatGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], ChatGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('typing'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], ChatGateway.prototype, "handleTyping", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('messages_read'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "handleMessagesRead", null);
exports.ChatGateway = ChatGateway = ChatGateway_1 = __decorate([
    (0, websockets_1.WebSocketGateway)({
        namespace: '/chat',
        cors: { origin: '*' },
    }),
    __metadata("design:paramtypes", [jwt_1.JwtService,
        message_repository_1.MessageRepository])
], ChatGateway);
//# sourceMappingURL=chat.gateway.js.map