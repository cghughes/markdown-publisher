import express, { type Express } from "express";

import { registerRoutes, type RouteContext } from "./routes.js";

export interface ServerInstance {
  app: Express;
  url: string;
  close(): Promise<void>;
}

export async function createServer(context: RouteContext): Promise<ServerInstance> {
  const app = express();
  app.use(express.json());
  registerRoutes(app, context);

  const server = app.listen(context.port, context.host);

  await new Promise<void>((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });

  return {
    app,
    url: `http://${context.host}:${context.port}`,
    close: () =>
      new Promise((resolve, reject) => {
        server.closeAllConnections();
        server.close((error) => (error ? reject(error) : resolve()));
      })
  };
}
