export interface IHoroscopeStrategy {
    calculate(birthdate: Date): string;
}
export interface IZodiacStrategy {
    calculate(birthYear: number): string;
}
