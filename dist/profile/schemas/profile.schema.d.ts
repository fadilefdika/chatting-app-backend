import { Document, Types } from 'mongoose';
export type ProfileDocument = Profile & Document;
export declare enum Gender {
    MALE = "male",
    FEMALE = "female",
    OTHER = "other",
    PREFER_NOT_TO_SAY = "prefer_not_to_say"
}
export declare class Profile {
    userId: Types.ObjectId;
    name: string;
    gender: string;
    birthday: Date;
    horoscope: string;
    zodiac: string;
    height: number;
    weight: number;
    interests: string[];
}
export declare const ProfileSchema: import("mongoose").Schema<Profile, import("mongoose").Model<Profile, any, any, any, (Document<unknown, any, Profile, any, import("mongoose").DefaultSchemaOptions> & Profile & {
    _id: Types.ObjectId;
} & {
    __v: number;
} & {
    id: string;
}) | (Document<unknown, any, Profile, any, import("mongoose").DefaultSchemaOptions> & Profile & {
    _id: Types.ObjectId;
} & {
    __v: number;
}), any, Profile>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Profile, Document<unknown, {}, Profile, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Profile & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    userId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Profile, Document<unknown, {}, Profile, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Profile & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    name?: import("mongoose").SchemaDefinitionProperty<string, Profile, Document<unknown, {}, Profile, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Profile & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    gender?: import("mongoose").SchemaDefinitionProperty<string, Profile, Document<unknown, {}, Profile, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Profile & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    birthday?: import("mongoose").SchemaDefinitionProperty<Date, Profile, Document<unknown, {}, Profile, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Profile & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    horoscope?: import("mongoose").SchemaDefinitionProperty<string, Profile, Document<unknown, {}, Profile, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Profile & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    zodiac?: import("mongoose").SchemaDefinitionProperty<string, Profile, Document<unknown, {}, Profile, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Profile & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    height?: import("mongoose").SchemaDefinitionProperty<number, Profile, Document<unknown, {}, Profile, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Profile & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    weight?: import("mongoose").SchemaDefinitionProperty<number, Profile, Document<unknown, {}, Profile, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Profile & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    interests?: import("mongoose").SchemaDefinitionProperty<string[], Profile, Document<unknown, {}, Profile, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Profile & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
}, Profile>;
