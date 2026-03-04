export interface SendMessagePayload {
    messageId: string;
    conversationId?: string;
    senderId: string;
    receiverId: string;
    content: string;
}
export interface IMessageQueue {
    publish(payload: SendMessagePayload): Promise<void>;
}
export declare const MESSAGE_QUEUE: unique symbol;
