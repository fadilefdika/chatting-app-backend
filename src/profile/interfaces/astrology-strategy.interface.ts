/** Strategy interface for horoscope calculation */
export interface IHoroscopeStrategy {
  calculate(birthdate: Date): string;
}

/** Strategy interface for zodiac calculation */
export interface IZodiacStrategy {
  calculate(birthYear: number): string;
}
