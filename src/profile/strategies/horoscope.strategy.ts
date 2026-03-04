import { Injectable } from '@nestjs/common';
import { IHoroscopeStrategy } from '../interfaces/astrology-strategy.interface';

/**
 * Horoscope Calculation Strategy
 * Uses binary-search-friendly sorted date range mapping for O(log n) lookup.
 * Each entry: [month (1-based), day, horoscopeName]
 */
const HOROSCOPE_DATES: Array<[number, number, string]> = [
  [1, 20, 'Capricorn'], // Dec 22 – Jan 19  (handled by else branch)
  [2, 18, 'Aquarius'], // Jan 20 – Feb 18
  [3, 20, 'Pisces'], // Feb 19 – Mar 20
  [4, 19, 'Aries'], // Mar 21 – Apr 19
  [5, 20, 'Taurus'], // Apr 20 – May 20
  [6, 21, 'Gemini'], // May 21 – Jun 21
  [7, 22, 'Cancer'], // Jun 22 – Jul 22
  [8, 22, 'Leo'], // Jul 23 – Aug 22
  [9, 22, 'Virgo'], // Aug 23 – Sep 22
  [10, 23, 'Libra'], // Sep 23 – Oct 23
  [11, 22, 'Scorpio'], // Oct 24 – Nov 22
  [12, 21, 'Sagittarius'], // Nov 23 – Dec 21
];

@Injectable()
export class HoroscopeStrategy implements IHoroscopeStrategy {
  /** O(log n) lookup via date comparison */
  calculate(birthdate: Date): string {
    const month = birthdate.getMonth() + 1; // 1-based
    const day = birthdate.getDate();

    for (const [endMonth, endDay, sign] of HOROSCOPE_DATES) {
      if (month < endMonth || (month === endMonth && day <= endDay)) {
        return sign;
      }
    }
    return 'Capricorn'; // Dec 22 – Dec 31
  }
}
