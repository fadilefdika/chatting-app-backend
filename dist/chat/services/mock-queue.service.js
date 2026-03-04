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
var MockQueueService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockQueueService = void 0;
const common_1 = require("@nestjs/common");
const message_schema_1 = require("../schemas/message.schema");
const conversation_repository_1 = require("../repositories/conversation.repository");
const message_repository_1 = require("../repositories/message.repository");
const chat_gateway_1 = require("../gateways/chat.gateway");
let MockQueueService = MockQueueService_1 = class MockQueueService {
    conversationRepository;
    messageRepository;
    chatGateway;
    logger = new common_1.Logger(MockQueueService_1.name);
    constructor(conversationRepository, messageRepository, chatGateway) {
        this.conversationRepository = conversationRepository;
        this.messageRepository = messageRepository;
        this.chatGateway = chatGateway;
    }
    async publish(payload) {
        this.logger.warn(`[MOCK QUEUE] Processing message ${payload.messageId} in-process (no RabbitMQ)`);
        const isDuplicate = await this.messageRepository.existsByMessageId(payload.messageId);
        if (isDuplicate) {
            this.logger.warn(`[MOCK QUEUE] Duplicate messageId ${payload.messageId} — skipping`);
            return;
        }
        const conversation = await this.conversationRepository.findOrCreate(payload.senderId, payload.receiverId);
        const conversationId = (conversation._id ?? conversation).toString();
        const message = await this.messageRepository.create({
            messageId: payload.messageId,
            conversationId: conversationId,
            senderId: payload.senderId,
            receiverId: payload.receiverId,
            content: payload.content,
            status: message_schema_1.MessageStatus.SENT,
        });
        await this.conversationRepository.updateLastMessage(conversationId, payload.content);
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
};
exports.MockQueueService = MockQueueService;
exports.MockQueueService = MockQueueService = MockQueueService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [conversation_repository_1.ConversationRepository,
        message_repository_1.MessageRepository,
        chat_gateway_1.ChatGateway])
], MockQueueService);
//# sourceMappingURL=mock-queue.service.js.map