declare const _default: () => {
    port: number;
    nodeEnv: string;
    mongoUri: string;
    rabbitmqUrl: string;
    useMockQueue: boolean;
    jwt: {
        secret: string;
        expiresIn: string;
    };
    throttle: {
        ttl: number;
        limit: number;
    };
};
export default _default;
