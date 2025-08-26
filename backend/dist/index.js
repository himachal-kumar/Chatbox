"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const server_1 = require("@apollo/server");
const express4_1 = require("@apollo/server/express4");
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const cors_1 = __importDefault(require("cors"));
const body_parser_1 = __importDefault(require("body-parser"));
const ws_1 = require("ws");
const ws_2 = require("graphql-ws/lib/use/ws");
const drainHttpServer_1 = require("@apollo/server/plugin/drainHttpServer");
const schema_1 = require("@graphql-tools/schema");
const typeDefs_1 = require("./schema/typeDefs");
const resolvers_1 = require("./schema/resolvers");
const loggingPlugin = {
    requestDidStart(requestContext) {
        return __awaiter(this, void 0, void 0, function* () {
            const operationName = requestContext.request.operationName || "Unnamed Operation";
            console.log(`[Apollo Server] Request started: ${operationName}`);
            return {
                parsingDidStart() {
                    return __awaiter(this, void 0, void 0, function* () {
                        console.log(`[Apollo Server] Parsing started for: ${operationName}`);
                    });
                },
                validationDidStart() {
                    return __awaiter(this, void 0, void 0, function* () {
                        console.log(`[Apollo Server] Validation started for: ${operationName}`);
                    });
                },
                didResolveOperation() {
                    return __awaiter(this, void 0, void 0, function* () {
                        console.log(`[Apollo Server] Operation resolved: ${operationName}`);
                    });
                },
                willSendResponse(context) {
                    return __awaiter(this, void 0, void 0, function* () {
                        console.log(`[Apollo Server] Sending response for: ${operationName}`, context.response);
                    });
                },
                didEncounterErrors(context) {
                    return __awaiter(this, void 0, void 0, function* () {
                        console.error(`[Apollo Server] Errors in operation ${operationName}:`, context.errors);
                    });
                },
            };
        });
    },
};
function startServer() {
    return __awaiter(this, void 0, void 0, function* () {
        const app = (0, express_1.default)();
        const httpServer = http_1.default.createServer(app);
        const schema = (0, schema_1.makeExecutableSchema)({ typeDefs: typeDefs_1.typeDefs, resolvers: resolvers_1.resolvers });
        const wsServer = new ws_1.WebSocketServer({
            server: httpServer,
            path: "/graphql",
        });
        const serverCleanup = (0, ws_2.useServer)({
            schema,
            onConnect: (ctx) => console.log("[WebSocket] Client connected", ctx),
            onDisconnect: (ctx) => console.log("[WebSocket] Client disconnected", ctx),
        }, wsServer);
        const server = new server_1.ApolloServer({
            schema,
            plugins: [
                loggingPlugin,
                (0, drainHttpServer_1.ApolloServerPluginDrainHttpServer)({ httpServer }),
                {
                    serverWillStart() {
                        return __awaiter(this, void 0, void 0, function* () {
                            return {
                                drainServer() {
                                    return __awaiter(this, void 0, void 0, function* () {
                                        yield serverCleanup.dispose();
                                        console.log("[Apollo Server] WebSocket server disposed");
                                    });
                                },
                            };
                        });
                    },
                },
            ],
        });
        yield server.start();
        app.use("/graphql", (0, cors_1.default)(), body_parser_1.default.json(), (0, express4_1.expressMiddleware)(server));
        const PORT = 4000;
        httpServer.listen(PORT, () => {
            console.log(`[Apollo Server] HTTP server ready at http://localhost:${PORT}/graphql`);
            console.log(`[Apollo Server] Subscriptions ready at ws://localhost:${PORT}/graphql`);
        });
    });
}
startServer();
