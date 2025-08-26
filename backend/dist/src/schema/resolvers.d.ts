import { Message } from "../models/Message";
export declare const resolvers: {
    Query: {
        messages: () => Message[];
    };
    Mutation: {
        postMessage: (_: any, { user, content }: {
            user: string;
            content: string;
        }) => Message;
    };
    Subscription: {
        messagePosted: {
            subscribe: () => any;
        };
    };
};
//# sourceMappingURL=resolvers.d.ts.map