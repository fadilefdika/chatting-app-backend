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
var ChatProducer_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatProducer = exports.CHAT_QUEUE = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const amqp = __importStar(require("amqp-connection-manager"));
exports.CHAT_QUEUE = 'chat_queue';
let ChatProducer = ChatProducer_1 = class ChatProducer {
    configService;
    logger = new common_1.Logger(ChatProducer_1.name);
    channelWrapper;
    constructor(configService) {
        this.configService = configService;
    }
    async initialize() {
        const url = this.configService.get('rabbitmqUrl');
        const connection = amqp.connect([url]);
        connection.on('connect', () => this.logger.log('ChatProducer: Connected to RabbitMQ'));
        connection.on('disconnect', ({ err }) => this.logger.warn(`ChatProducer: Disconnected — ${err?.message ?? 'unknown reason'}`));
        this.channelWrapper = connection.createChannel({
            json: false,
            setup: async (channel) => {
                await channel.assertQueue(exports.CHAT_QUEUE, { durable: true });
                this.logger.log(`Queue "${exports.CHAT_QUEUE}" asserted`);
            },
        });
    }
    async publish(payload) {
        const content = Buffer.from(JSON.stringify(payload));
        await this.channelWrapper.sendToQueue(exports.CHAT_QUEUE, content, {
            persistent: true,
            contentType: 'application/json',
        });
        this.logger.debug(`Published message ${payload.messageId} to queue "${exports.CHAT_QUEUE}"`);
    }
};
exports.ChatProducer = ChatProducer;
exports.ChatProducer = ChatProducer = ChatProducer_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], ChatProducer);
//# sourceMappingURL=chat.producer.js.map