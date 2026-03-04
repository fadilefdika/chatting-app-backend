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
exports.MessageRepository = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const message_schema_1 = require("../schemas/message.schema");
let MessageRepository = class MessageRepository {
    messageModel;
    constructor(messageModel) {
        this.messageModel = messageModel;
    }
    async existsByMessageId(messageId) {
        return !!(await this.messageModel.exists({ messageId }));
    }
    async create(data) {
        const msg = new this.messageModel(data);
        const saved = await msg.save();
        return saved.toObject();
    }
    async findByConversation(conversationId, page, limit) {
        const filter = {
            conversationId: new mongoose_2.Types.ObjectId(conversationId),
            isDeleted: false,
        };
        const [messages, total] = await Promise.all([
            this.messageModel
                .find(filter)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .select('-__v -isDeleted -deletedAt')
                .lean()
                .exec(),
            this.messageModel.countDocuments(filter),
        ]);
        return { messages, total };
    }
    async countUnread(conversationId, receiverId) {
        return this.messageModel.countDocuments({
            conversationId: new mongoose_2.Types.ObjectId(conversationId),
            receiverId: new mongoose_2.Types.ObjectId(receiverId),
            status: { $in: [message_schema_1.MessageStatus.SENT, message_schema_1.MessageStatus.DELIVERED] },
        });
    }
    async markAsDelivered(messageId) {
        await this.messageModel.findOneAndUpdate({ messageId, status: message_schema_1.MessageStatus.SENT }, { $set: { status: message_schema_1.MessageStatus.DELIVERED, deliveredAt: new Date() } });
    }
    async markManyAsRead(messageIds, receiverId) {
        await this.messageModel.updateMany({
            _id: { $in: messageIds.map((id) => new mongoose_2.Types.ObjectId(id)) },
            receiverId: new mongoose_2.Types.ObjectId(receiverId),
            status: { $ne: message_schema_1.MessageStatus.READ },
        }, { $set: { status: message_schema_1.MessageStatus.READ, readAt: new Date() } });
    }
    async softDelete(messageId, requesterId) {
        const result = await this.messageModel.findOneAndUpdate({
            _id: new mongoose_2.Types.ObjectId(messageId),
            senderId: new mongoose_2.Types.ObjectId(requesterId),
            isDeleted: false,
        }, { $set: { isDeleted: true, deletedAt: new Date() } });
        return !!result;
    }
};
exports.MessageRepository = MessageRepository;
exports.MessageRepository = MessageRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(message_schema_1.Message.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], MessageRepository);
//# sourceMappingURL=message.repository.js.map