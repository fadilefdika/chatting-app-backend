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
exports.ProfileService = void 0;
const common_1 = require("@nestjs/common");
const profile_repository_1 = require("./repositories/profile.repository");
const horoscope_strategy_1 = require("./strategies/horoscope.strategy");
const zodiac_strategy_1 = require("./strategies/zodiac.strategy");
let ProfileService = class ProfileService {
    profileRepository;
    horoscopeStrategy;
    zodiacStrategy;
    constructor(profileRepository, horoscopeStrategy, zodiacStrategy) {
        this.profileRepository = profileRepository;
        this.horoscopeStrategy = horoscopeStrategy;
        this.zodiacStrategy = zodiacStrategy;
    }
    async getProfile(userId) {
        const profile = await this.profileRepository.findByUserId(userId);
        if (!profile) {
            throw new common_1.NotFoundException('Profile not found. Please complete your profile first.');
        }
        return profile;
    }
    async updateProfile(userId, dto) {
        const update = { ...dto };
        if (dto.birthday) {
            const birthdate = new Date(dto.birthday);
            update.horoscope = this.horoscopeStrategy.calculate(birthdate);
            update.zodiac = this.zodiacStrategy.calculate(birthdate.getFullYear());
        }
        const updated = await this.profileRepository.upsertByUserId(userId, update);
        return updated.toObject();
    }
    async getProfiles(currentUserId) {
        return this.profileRepository.findAllExcluding(currentUserId);
    }
};
exports.ProfileService = ProfileService;
exports.ProfileService = ProfileService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [profile_repository_1.ProfileRepository,
        horoscope_strategy_1.HoroscopeStrategy,
        zodiac_strategy_1.ZodiacStrategy])
], ProfileService);
//# sourceMappingURL=profile.service.js.map