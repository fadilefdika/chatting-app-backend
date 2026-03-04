import { IZodiacStrategy } from '../interfaces/astrology-strategy.interface';
export declare class ZodiacStrategy implements IZodiacStrategy {
    calculate(birthYear: number): string;
}
