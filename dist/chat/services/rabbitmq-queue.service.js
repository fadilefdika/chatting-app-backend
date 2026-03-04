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
var RabbitMQQueueService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RabbitMQQueueService = void 0;
const common_1 = require("@nestjs/common");
const chat_producer_1 = require("../producers/chat.producer");
let RabbitMQQueueService = RabbitMQQueueService_1 = class RabbitMQQueueService {
    chatProducer;
    logger = new common_1.Logger(RabbitMQQueueService_1.name);
    constructor(chatProducer) {
        this.chatProducer = chatProducer;
    }
    async publish(payload) {
        await this.chatProducer.publish(payload);
        this.logger.debug(`Message ${payload.messageId} published to RabbitMQ`);
    }
};
exports.RabbitMQQueueService = RabbitMQQueueService;
exports.RabbitMQQueueService = RabbitMQQueueService = RabbitMQQueueService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [chat_producer_1.ChatProducer])
], RabbitMQQueueService);
//# sourceMappingURL=rabbitmq-queue.service.js.map