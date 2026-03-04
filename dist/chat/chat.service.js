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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatService = void 0;
const common_1 = require("@nestjs/common");
const uuid_1 = require("uuid");
const conversation_repository_1 = require("./repositories/conversation.repository");
const message_repository_1 = require("./repositories/message.repository");
const chat_gateway_1 = require("./gateways/chat.gateway");
const message_queue_interface_1 = require("../common/interfaces/message-queue.interface");
let ChatService = class ChatService {
    conversationRepository;
    messageRepository;
    messageQueue;
    chatGateway;
    constructor(conversationRepository, messageRepository, messageQueue, chatGateway) {
        this.conversationRepository = conversationRepository;
        this.messageRepository = messageRepository;
        this.messageQueue = messageQueue;
        this.chatGateway = chatGateway;
    }
    async sendMessage(senderId, dto) {
        if (senderId === dto.receiverId) {
            throw new common_1.UnauthorizedException('Cannot send a message to yourself');
        }
        const messageId = dto.messageId || (0, uuid_1.v4)();
        const conversation = await this.conversationRepository.findOrCreate(senderId, dto.receiverId);
        const conversationId = (conversation._id ?? conversation).toString();
        await this.messageQueue.publish({
            messageId,
            conversationId,
            senderId,
            receiverId: dto.receiverId,
            content: dto.content,
        });
        return { messageId, queued: true };
    }
    async getMessages(conversationId, userId, query) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 20;
        const { messages, total } = await this.messageRepository.findByConversation(conversationId, page, limit);
        const unreadCount = await this.messageRepository.countUnread(conversationId, userId);
        return { messages, total, page, limit, unreadCount };
    }
    async getConversations(userId, page, limit) {
        return this.conversationRepository.findByUserId(userId, page, limit);
    }
    async markAsRead(userId, dto) {
        await this.messageRepository.markManyAsRead(dto.messageIds, userId);
        return { updated: true };
    }
    async deleteMessage(messageId, requesterId) {
        const deleted = await this.messageRepository.softDelete(messageId, requesterId);
        if (!deleted) {
            throw new common_1.NotFoundException('Message not found or you are not the sender');
        }
        return { deleted: true };
    }
    getOnlineUsers() {
        return this.chatGateway.getOnlineUsers();
    }
};
exports.ChatService = ChatService;
exports.ChatService = ChatService = __decorate([
    (0, common_1.Injectable)(),
    __param(2, (0, common_1.Inject)(message_queue_interface_1.MESSAGE_QUEUE)),
    __metadata("design:paramtypes", [conversation_repository_1.ConversationRepository,
        message_repository_1.MessageRepository, Object, chat_gateway_1.ChatGateway])
], ChatService);
//# sourceMappingURL=chat.service.js.map