import { Injectable } from '@nestjs/common';
import { IZodiacStrategy } from '../interfaces/astrology-strategy.interface';

/**
 * Chinese Zodiac Strategy
 * Uses modulo-12 arithmetic on the birth year.
 * Reference year 1900 = Rat (index 0).
 */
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
] as const;

@Injectable()
export class ZodiacStrategy implements IZodiacStrategy {
  calculate(birthYear: number): string {
    // (year - 1900) mod 12, keeping positive for pre-1900 years
    const index = (((birthYear - 1900) % 12) + 12) % 12;
    return ZODIAC_ANIMALS[index];
  }
}
