// src/App.tsx
import React from "react";
import { ApolloProvider } from "@apollo/client/react";
import client from "./apolloClient";
import Chat from "./components/Chats";

function App() {
  return (
    <ApolloProvider client={client}>
      <Chat />
    </ApolloProvider>
  );
}

export default App;
