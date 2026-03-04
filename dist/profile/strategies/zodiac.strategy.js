"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ZodiacStrategy = void 0;
const common_1 = require("@nestjs/common");
const ZODIAC_ANIMALS = [
    'Rat',
    'Ox',
    'Tiger',
    'Rabbit',
    'Dragon',
    'Snake',
    'Horse',
    'Goat',
    'Monkey',
    'Rooster',
    'Dog',
    'Pig',
];
let ZodiacStrategy = class ZodiacStrategy {
    calculate(birthYear) {
        const index = (((birthYear - 1900) % 12) + 12) % 12;
        return ZODIAC_ANIMALS[index];
    }
};
exports.ZodiacStrategy = ZodiacStrategy;
exports.ZodiacStrategy = ZodiacStrategy = __decorate([
    (0, common_1.Injectable)()
], ZodiacStrategy);
//# sourceMappingURL=zodiac.strategy.js.map