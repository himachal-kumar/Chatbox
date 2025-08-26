import {
  ApolloClient,
  InMemoryCache,
  HttpLink,
  ApolloLink,
} from "@apollo/client";
import { GraphQLWsLink } from "@apollo/client/link/subscriptions";
import { createClient } from "graphql-ws";
import { getMainDefinition } from "@apollo/client/utilities";

// HTTP link for queries and mutations
const httpLink = new HttpLink({
  uri: "http://localhost:4000/graphql",
});

// WebSocket link configured with keepAlive and automatic reconnect
const wsLink = new GraphQLWsLink(
  createClient({
    url: "ws://localhost:4000/graphql",
    keepAlive: 30000,
    retryAttempts: Infinity,
    shouldRetry: () => true,
    on: {
      connecting: () => console.log("WebSocket connecting"),
      connected: () => console.log("WebSocket connected"),
      closed: (event) => {
        console.log("WebSocket disconnected", event);
      },
      error: (err) => {
        console.error("WebSocket error:", err);
      },
    },
  })
);

// Split link: route subscription operations over WebSocket and others over HTTP
const splitLink = ApolloLink.split(
  ({ query }) => {
    const definition = getMainDefinition(query);
    return (
      definition.kind === "OperationDefinition" &&
      definition.operation === "subscription"
    );
  },
  wsLink,
  httpLink
);

// Apollo Client instance with combined link and in-memory cache
const client = new ApolloClient({
  link: splitLink,
  cache: new InMemoryCache(),
});

export default client;
