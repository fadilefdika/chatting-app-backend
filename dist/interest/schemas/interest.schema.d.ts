import { Document } from 'mongoose';
export type InterestDocument = Interest & Document;
export declare class Interest {
    name: string;
}
export declare const InterestSchema: import("mongoose").Schema<Interest, import("mongoose").Model<Interest, any, any, any, (Document<unknown, any, Interest, any, import("mongoose").DefaultSchemaOptions> & Interest & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
} & {
    id: string;
}) | (Document<unknown, any, Interest, any, import("mongoose").DefaultSchemaOptions> & Interest & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}), any, Interest>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Interest, Document<unknown, {}, Interest, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Interest & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    name?: import("mongoose").SchemaDefinitionProperty<string, Interest, Document<unknown, {}, Interest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Interest & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
}, Interest>;
