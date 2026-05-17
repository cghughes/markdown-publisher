import type { Express } from "express";

import type { PreviewSession } from "../render/document-model.js";

export interface RouteContext {
  host: string;
  port: number;
  getSession(): Promise<PreviewSession>;
}

export function registerRoutes(app: Express, context: RouteContext): void {
  app.get("/health", (_request, response) => {
    response.json({ ok: true });
  });

  app.get("/document", async (_request, response, next) => {
    try {
      const session = await context.getSession();
      response.json({
        sourcePath: session.document.sourcePath,
        baseName: session.document.baseName,
        rawMarkdown: session.document.rawMarkdown,
        diagrams: session.document.diagrams,
        stylesheets: session.stylesheets
      });
    } catch (error) {
      next(error);
    }
  });
}
