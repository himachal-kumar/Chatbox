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
            console.log("Publishing MESSAGE_POSTED event:", newMessage);
            PubSubInstance_1.pubsub.publish(MESSAGE_POSTED, { messagePosted: newMessage });
            return newMessage;
        },
    },
    Subscription: {
        messagePosted: {
            subscribe: () => {
                console.log("Subscription to MESSAGE_POSTED started");
                return PubSubInstance_1.pubsub.asyncIterableIterator(MESSAGE_POSTED);
            },
        },
    },
};
