export declare class SendMessageDto {
    messageId: string;
    receiverId: string;
    content: string;
}
export declare class GetMessagesDto {
    page?: number;
    limit?: number;
}
export declare class MarkReadDto {
    messageIds: string[];
}
