import { PubSub } from "graphql-subscriptions";
import { Message } from "../models/Message";
interface MessageEvents {
    [event: string]: unknown;
    MESSAGE_POSTED: {
        messagePosted: Message;
    };
}
export declare const pubsub: PubSub<MessageEvents>;
export {};
//# sourceMappingURL=PubSubInstance.d.ts.map