"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var ChatConsumer_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatConsumer = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const amqp = __importStar(require("amqp-connection-manager"));
const conversation_repository_1 = require("../repositories/conversation.repository");
const message_repository_1 = require("../repositories/message.repository");
const chat_gateway_1 = require("../gateways/chat.gateway");
const chat_producer_1 = require("../producers/chat.producer");
const message_schema_1 = require("../schemas/message.schema");
let ChatConsumer = ChatConsumer_1 = class ChatConsumer {
    configService;
    conversationRepository;
    messageRepository;
    chatGateway;
    logger = new common_1.Logger(ChatConsumer_1.name);
    channelWrapper;
    constructor(configService, conversationRepository, messageRepository, chatGateway) {
        this.configService = configService;
        this.conversationRepository = conversationRepository;
        this.messageRepository = messageRepository;
        this.chatGateway = chatGateway;
    }
    async onModuleInit() {
        const url = this.configService.get('rabbitmqUrl');
        const connection = amqp.connect([url]);
        connection.on('connect', () => this.logger.log('ChatConsumer: Connected to RabbitMQ'));
        connection.on('disconnect', ({ err }) => this.logger.warn(`ChatConsumer: Disconnected — ${err?.message}`));
        this.channelWrapper = connection.createChannel({
            setup: async (channel) => {
                await channel.assertQueue(chat_producer_1.CHAT_QUEUE, { durable: true });
                await channel.prefetch(1);
                await channel.consume(chat_producer_1.CHAT_QUEUE, (msg) => this.handleMessage(channel, msg), {
                    noAck: false,
                });
                this.logger.log('ChatConsumer listening on queue');
            },
        });
    }
    async handleMessage(channel, msg) {
        if (!msg)
            return;
        const retryCount = msg.properties.headers?.['x-retry-count'] ?? 0;
        let payload;
        try {
            payload = JSON.parse(msg.content.toString());
        }
        catch {
            this.logger.error('Failed to parse message — dead-lettering');
            channel.nack(msg, false, false);
            return;
        }
        try {
            const isDuplicate = await this.messageRepository.existsByMessageId(payload.messageId);
            if (isDuplicate) {
                this.logger.warn(`Duplicate messageId ${payload.messageId} — skipping`);
                channel.ack(msg);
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
            this.logger.debug(`Message ${payload.messageId} saved and dispatched`);
            channel.ack(msg);
        }
        catch (err) {
            this.logger.error(`Failed to process message ${payload?.messageId}: ${err.message}`);
            if (retryCount < 3) {
                void this.requeueWithDelay(payload, retryCount + 1);
                channel.nack(msg, false, false);
            }
            else {
                this.logger.error(`Message ${payload?.messageId} exceeded max retries — dead-lettering`);
                channel.nack(msg, false, false);
            }
        }
    }
    async requeueWithDelay(payload, attempt) {
        const delay = attempt * 2000;
        await new Promise((r) => setTimeout(r, delay));
        await this.channelWrapper.sendToQueue(chat_producer_1.CHAT_QUEUE, Buffer.from(JSON.stringify(payload)), {
            persistent: true,
            headers: { 'x-retry-count': attempt },
        });
        this.logger.warn(`Requeued message ${payload.messageId} (attempt ${attempt})`);
    }
};
exports.ChatConsumer = ChatConsumer;
exports.ChatConsumer = ChatConsumer = ChatConsumer_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        conversation_repository_1.ConversationRepository,
        message_repository_1.MessageRepository,
        chat_gateway_1.ChatGateway])
], ChatConsumer);
//# sourceMappingURL=chat.consumer.js.map