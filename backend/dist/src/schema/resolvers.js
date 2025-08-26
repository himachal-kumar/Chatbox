"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolvers = void 0;
const PubSubInstance_1 = require("../pubsub/PubSubInstance");
const generateId_1 = require("../utils/generateId");
const Message_1 = require("../models/Message");
const MESSAGE_POSTED = "MESSAGE_POSTED";
exports.resolvers = {
    Query: {
        messages: () => Message_1.messages,
    },
    Mutation: {
        postMessage: (_, { user, content }) => {
            const newMessage = {
                id: (0, generateId_1.generateId)(),
                user,
                content,
                createdAt: new Date().toISOString(),
            };
            Message_1.messages.push(newMessage);
            PubSubInstance_1.pubsub.publish("MESSAGE_POSTED", { messagePosted: newMessage });
            return newMessage;
        },
    },
    Subscription: {
        messagePosted: {
            subscribe: () => PubSubInstance_1.pubsub.asyncIterator("MESSAGE_POSTED"),
        },
    },
};
//# sourceMappingURL=resolvers.js.map