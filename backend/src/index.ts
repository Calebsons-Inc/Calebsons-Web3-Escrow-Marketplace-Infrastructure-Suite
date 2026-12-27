import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express5";
import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";
import { orderResolvers } from "./graphql/resolvers/orderResolver.js";
import { userResolvers } from "./graphql/resolvers/userResolver.js";
import { escrowResolvers } from "./graphql/resolvers/escrowResolver.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

dotenv.config();

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL || "file:./prisma/dev.db",
});
const prisma = new PrismaClient({ adapter });

const typeDefs = readFileSync(
  join(__dirname, "./graphql/schema.graphql"),
  "utf-8"
);

const resolvers = {
  Query: {
    ...orderResolvers.Query,
    ...userResolvers.Query,
    ...escrowResolvers.Query,
  },
  Mutation: {
    ...orderResolvers.Mutation,
    ...userResolvers.Mutation,
  },
};

async function startServer() {
  const app = express();

  app.use(
    cors({
      origin: process.env.FRONTEND_URL || "http://localhost:3000",
      credentials: true,
    })
  );
  app.use(bodyParser.json());

  const server = new ApolloServer({
    typeDefs,
    resolvers,
    introspection: true,
  });

  await server.start();

  app.use(
    "/graphql",
    expressMiddleware(server, {
      context: async ({ req }) => ({
        prisma,
        req,
      }),
    })
  );

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  const PORT = parseInt(process.env.PORT || "4000", 10);

  await prisma.$connect();
  console.log("Connected to database");

  app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}/graphql`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
