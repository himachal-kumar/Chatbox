import { pubsub } from "../pubsub/PubSubInstance";
import { generateId } from "../utils/generateId";
import { messages, Message } from "../models/Message";

const MESSAGE_POSTED = "MESSAGE_POSTED";

export const resolvers = {
  Query: {
    messages: () => messages,
  },
  Mutation: {
    postMessage: (
      _: any,
      { user, content }: { user: string; content: string }
    ) => {
      const newMessage: Message = {
        id: generateId(),
        user,
        content,
        createdAt: new Date().toISOString(),
      };

      messages.push(newMessage);
      console.log("Publishing MESSAGE_POSTED event:", newMessage);

      pubsub.publish(MESSAGE_POSTED, { messagePosted: newMessage });

      return newMessage;
    },
  },
  Subscription: {
    messagePosted: {
      subscribe: () => {
        console.log("Subscription to MESSAGE_POSTED started");
        return pubsub.asyncIterableIterator(MESSAGE_POSTED);
      },
    },
  },
};
