import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@apollo/server/express4";
import express from "express";
import http from "http";
import cors from "cors";
import bodyParser from "body-parser";
import { WebSocketServer } from "ws";
import { useServer } from "graphql-ws/lib/use/ws";
import { ApolloServerPluginDrainHttpServer } from "@apollo/server/plugin/drainHttpServer";
import { makeExecutableSchema } from "@graphql-tools/schema";
import { typeDefs } from "./schema/typeDefs";
import { resolvers } from "./schema/resolvers";

const loggingPlugin = {


  async requestDidStart(requestContext: any) {
    const operationName =
      requestContext.request.operationName || "Unnamed Operation";
    console.log(`[Apollo Server] Request started: ${operationName}`);

    return {
      async parsingDidStart() {
        console.log(`[Apollo Server] Parsing started for: ${operationName}`);
      },
      async validationDidStart() {
        console.log(`[Apollo Server] Validation started for: ${operationName}`);
      },
      async didResolveOperation() {
        console.log(`[Apollo Server] Operation resolved: ${operationName}`);
      },
      async willSendResponse(context: any) {
        console.log(
          `[Apollo Server] Sending response for: ${operationName}`,
          context.response
        );
      },
      async didEncounterErrors(context: any) {
        console.error(
          `[Apollo Server] Errors in operation ${operationName}:`,
          context.errors
        );
      },
    };
  },
};






async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);

  const schema = makeExecutableSchema({ typeDefs, resolvers });

  const wsServer = new WebSocketServer({
    server: httpServer,
    path: "/graphql",
  });

  const serverCleanup = useServer(
    {
      schema,
      onConnect: (ctx) => console.log("[WebSocket] Client connected", ctx),
      onDisconnect: (ctx) =>
        console.log("[WebSocket] Client disconnected", ctx),
    },
    wsServer
  );

  const server = new ApolloServer({
    schema,
    plugins: [
      loggingPlugin,
      ApolloServerPluginDrainHttpServer({ httpServer }),
      {
        async serverWillStart() {
          return {
            async drainServer() {
              await serverCleanup.dispose();
              console.log("[Apollo Server] WebSocket server disposed");
            },
          };
        },
      },
    ],
  });

  await server.start();

  app.use("/graphql", cors(), bodyParser.json(), expressMiddleware(server));

  const PORT = 4000;
  httpServer.listen(PORT, () => {
    console.log(
      `[Apollo Server] HTTP server ready at http://localhost:${PORT}/graphql`
    );
    console.log(
      `[Apollo Server] Subscriptions ready at ws://localhost:${PORT}/graphql`
    );
  });
}

startServer();
