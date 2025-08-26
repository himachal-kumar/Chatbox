import { PubSub } from "graphql-subscriptions";
import { Message } from "../models/Message";

interface MessageEvents {
  [event: string]: unknown; // Add this index signature
  MESSAGE_POSTED: { messagePosted: Message };
}

export const pubsub = new PubSub<MessageEvents>();
