"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HoroscopeStrategy = void 0;
const common_1 = require("@nestjs/common");
const HOROSCOPE_DATES = [
    [1, 20, 'Capricorn'],
    [2, 18, 'Aquarius'],
    [3, 20, 'Pisces'],
    [4, 19, 'Aries'],
    [5, 20, 'Taurus'],
    [6, 21, 'Gemini'],
    [7, 22, 'Cancer'],
    [8, 22, 'Leo'],
    [9, 22, 'Virgo'],
    [10, 23, 'Libra'],
    [11, 22, 'Scorpio'],
    [12, 21, 'Sagittarius'],
];
let HoroscopeStrategy = class HoroscopeStrategy {
    calculate(birthdate) {
        const month = birthdate.getMonth() + 1;
        const day = birthdate.getDate();
        for (const [endMonth, endDay, sign] of HOROSCOPE_DATES) {
            if (month < endMonth || (month === endMonth && day <= endDay)) {
                return sign;
            }
        }
        return 'Capricorn';
    }
};
exports.HoroscopeStrategy = HoroscopeStrategy;
exports.HoroscopeStrategy = HoroscopeStrategy = __decorate([
    (0, common_1.Injectable)()
], HoroscopeStrategy);
//# sourceMappingURL=horoscope.strategy.js.map