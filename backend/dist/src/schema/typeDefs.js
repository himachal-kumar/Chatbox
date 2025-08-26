"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.typeDefs = void 0;
const graphql_tag_1 = __importDefault(require("graphql-tag"));
exports.typeDefs = (0, graphql_tag_1.default) `
  type Message {
    id: ID!
    user: String!
    content: String!
    createdAt: String!
  }
  type Query {
    messages: [Message!]!
  }
  type Mutation {
    postMessage(user: String!, content: String!): Message!
  }
  type Subscription {
    messagePosted: Message!
  }
`;
//# sourceMappingURL=typeDefs.js.map