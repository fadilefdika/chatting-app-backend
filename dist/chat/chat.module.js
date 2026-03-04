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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const config_1 = require("@nestjs/config");
const chat_controller_1 = require("./chat.controller");
const chat_service_1 = require("./chat.service");
const chat_gateway_1 = require("./gateways/chat.gateway");
const chat_producer_1 = require("./producers/chat.producer");
const chat_consumer_1 = require("./consumers/chat.consumer");
const mock_queue_service_1 = require("./services/mock-queue.service");
const rabbitmq_queue_service_1 = require("./services/rabbitmq-queue.service");
const conversation_repository_1 = require("./repositories/conversation.repository");
const message_repository_1 = require("./repositories/message.repository");
const conversation_schema_1 = require("./schemas/conversation.schema");
const message_schema_1 = require("./schemas/message.schema");
const auth_module_1 = require("../auth/auth.module");
const message_queue_interface_1 = require("../common/interfaces/message-queue.interface");
const messageQueueProvider = {
    provide: message_queue_interface_1.MESSAGE_QUEUE,
    imports: [config_1.ConfigModule],
    inject: [
        config_1.ConfigService,
        conversation_repository_1.ConversationRepository,
        message_repository_1.MessageRepository,
        chat_gateway_1.ChatGateway,
        chat_producer_1.ChatProducer,
    ],
    useFactory: (configService, conversationRepository, messageRepository, chatGateway, chatProducer) => {
        const useMockQueue = configService.get('useMockQueue');
        if (useMockQueue) {
            return new mock_queue_service_1.MockQueueService(conversationRepository, messageRepository, chatGateway);
        }
        return new rabbitmq_queue_service_1.RabbitMQQueueService(chatProducer);
    },
};
let ChatModule = class ChatModule {
    configService;
    chatProducer;
    constructor(configService, chatProducer) {
        this.configService = configService;
        this.chatProducer = chatProducer;
    }
    async onModuleInit() {
        const useMockQueue = this.configService.get('useMockQueue');
        if (!useMockQueue) {
            await this.chatProducer.initialize();
        }
    }
};
exports.ChatModule = ChatModule;
exports.ChatModule = ChatModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: conversation_schema_1.Conversation.name, schema: conversation_schema_1.ConversationSchema },
                { name: message_schema_1.Message.name, schema: message_schema_1.MessageSchema },
            ]),
            auth_module_1.AuthModule,
        ],
        controllers: [chat_controller_1.ChatController],
        providers: [
            conversation_repository_1.ConversationRepository,
            message_repository_1.MessageRepository,
            chat_gateway_1.ChatGateway,
            chat_producer_1.ChatProducer,
            chat_consumer_1.ChatConsumer,
            mock_queue_service_1.MockQueueService,
            rabbitmq_queue_service_1.RabbitMQQueueService,
            messageQueueProvider,
            chat_service_1.ChatService,
        ],
        exports: [chat_service_1.ChatService],
    }),
    __metadata("design:paramtypes", [config_1.ConfigService,
        chat_producer_1.ChatProducer])
], ChatModule);
//# sourceMappingURL=chat.module.js.map