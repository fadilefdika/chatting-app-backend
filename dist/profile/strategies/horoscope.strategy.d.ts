import { IHoroscopeStrategy } from '../interfaces/astrology-strategy.interface';
export declare class HoroscopeStrategy implements IHoroscopeStrategy {
    calculate(birthdate: Date): string;
}
