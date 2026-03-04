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
exports.ConversationRepository = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const conversation_schema_1 = require("../schemas/conversation.schema");
let ConversationRepository = class ConversationRepository {
    conversationModel;
    constructor(conversationModel) {
        this.conversationModel = conversationModel;
    }
    async findBetween(userAId, userBId) {
        const sorted = [userAId, userBId].sort();
        return this.conversationModel
            .findOne({ participants: { $all: sorted } })
            .select('-__v')
            .lean()
            .exec();
    }
    async findOrCreate(userAId, userBId) {
        const sorted = [
            new mongoose_2.Types.ObjectId(userAId),
            new mongoose_2.Types.ObjectId(userBId),
        ].sort((a, b) => a.toString().localeCompare(b.toString()));
        const existing = await this.conversationModel
            .findOne({ participants: { $all: sorted } })
            .lean()
            .exec();
        if (existing)
            return existing;
        const created = await this.conversationModel.create({
            participants: sorted,
        });
        return created.toObject();
    }
    async updateLastMessage(conversationId, content) {
        await this.conversationModel.findByIdAndUpdate(conversationId, {
            lastMessage: content,
            lastMessageAt: new Date(),
        });
    }
    async findByUserId(userId, page, limit) {
        return this.conversationModel
            .find({ participants: new mongoose_2.Types.ObjectId(userId) })
            .sort({ lastMessageAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .select('-__v')
            .lean()
            .exec();
    }
};
exports.ConversationRepository = ConversationRepository;
exports.ConversationRepository = ConversationRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(conversation_schema_1.Conversation.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], ConversationRepository);
//# sourceMappingURL=conversation.repository.js.map