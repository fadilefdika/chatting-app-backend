import { HoroscopeStrategy } from './horoscope.strategy';

describe('HoroscopeStrategy', () => {
  const strategy = new HoroscopeStrategy();

  const cases: [string, string][] = [
    // Capricorn boundary
    ['1990-01-01', 'Capricorn'],
    ['1990-01-19', 'Capricorn'],
    // Aquarius
    ['1990-01-20', 'Aquarius'],
    ['1990-02-18', 'Aquarius'],
    // Pisces
    ['1990-02-19', 'Pisces'],
    ['1990-03-20', 'Pisces'],
    // Aries
    ['1990-03-21', 'Aries'],
    ['1990-04-19', 'Aries'],
    // Taurus
    ['1990-04-20', 'Taurus'],
    ['1990-05-20', 'Taurus'],
    // Gemini
    ['1990-05-21', 'Gemini'],
    ['1990-06-21', 'Gemini'],
    // Cancer
    ['1990-06-22', 'Cancer'],
    ['1990-07-22', 'Cancer'],
    // Leo
    ['1990-07-23', 'Leo'],
    ['1990-08-22', 'Leo'],
    // Virgo
    ['1990-08-23', 'Virgo'],
    ['1990-09-22', 'Virgo'],
    // Libra
    ['1990-09-23', 'Libra'],
    ['1990-10-23', 'Libra'],
    // Scorpio
    ['1990-10-24', 'Scorpio'],
    ['1990-11-22', 'Scorpio'],
    // Sagittarius
    ['1990-11-23', 'Sagittarius'],
    ['1990-12-21', 'Sagittarius'],
    // Capricorn (Dec 22 – Dec 31)
    ['1990-12-22', 'Capricorn'],
    ['1990-12-31', 'Capricorn'],
  ];

  test.each(cases)('date %s → %s', (dateStr, expected) => {
    expect(strategy.calculate(new Date(dateStr))).toBe(expected);
  });
});
