export interface IUser {
    _id: string;
    email: string;
    username: string;
    passwordHash: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface SafeUser {
    _id: string;
    email: string;
    username: string;
    createdAt?: Date;
    updatedAt?: Date;
}
export interface AuthResponse {
    user: SafeUser;
    accessToken: string;
}
