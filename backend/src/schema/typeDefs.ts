import gql from "graphql-tag";

export const typeDefs = gql`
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
