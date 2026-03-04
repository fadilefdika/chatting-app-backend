import { ZodiacStrategy } from './zodiac.strategy';

describe('ZodiacStrategy', () => {
  const strategy = new ZodiacStrategy();

  const cases: [number, string][] = [
    [1900, 'Rat'],
    [1901, 'Ox'],
    [1902, 'Tiger'],
    [1903, 'Rabbit'],
    [1904, 'Dragon'],
    [1905, 'Snake'],
    [1906, 'Horse'],
    [1907, 'Goat'],
    [1908, 'Monkey'],
    [1909, 'Rooster'],
    [1910, 'Dog'],
    [1911, 'Pig'],
    // Cycle repeats
    [1912, 'Rat'],
    // Modern years
    [1990, 'Horse'],
    [1996, 'Rat'],
    [2000, 'Dragon'],
    [2024, 'Dragon'],
    // Pre-1900
    [1888, 'Rat'],
  ];

  test.each(cases)('year %d → %s', (year, expected) => {
    expect(strategy.calculate(year)).toBe(expected);
  });
});
