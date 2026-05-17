import path from "node:path";

import express, { type Express } from "express";

import type { PreviewSession } from "../render/document-model.js";
import { renderDocumentHtml } from "../render/markdown.js";
import { runExportJob } from "../export/export-job.js";
import { runPublishJob } from "../export/publish-job.js";
import { getProjectRoot } from "../shared/project-root.js";
import type { PreviewEvents } from "./preview-events.js";

const projectRoot = getProjectRoot(import.meta.url);

export interface RouteContext {
  host: string;
  port: number;
  getSession(): Promise<PreviewSession>;
  events?: PreviewEvents;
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
        renderedHtml: renderDocumentHtml(session.document),
        diagrams: session.document.diagrams,
        stylesheets: session.stylesheets
      });
    } catch (error) {
      next(error);
    }
  });

  app.post("/exports/pdf", async (request, response, next) => {
    try {
      const session = await context.getSession();
      const job = await runExportJob({
        document: session.document,
        stylesheets: session.stylesheets,
        format: "pdf",
        output: request.body?.output,
        trigger: "web"
      });
      response.json({ outputs: job.outputs });
    } catch (error) {
      next(error);
    }
  });

  app.post("/exports/word", async (request, response, next) => {
    try {
      const session = await context.getSession();
      const job = await runExportJob({
        document: session.document,
        stylesheets: session.stylesheets,
        format: "word",
        output: request.body?.output,
        trigger: "web"
      });
      response.json({ outputs: job.outputs });
    } catch (error) {
      next(error);
    }
  });

  app.post("/publish/diagrams", async (request, response, next) => {
    try {
      const session = await context.getSession();
      const job = await runPublishJob({
        document: session.document,
        stylesheets: session.stylesheets,
        output: request.body?.output,
        trigger: "web"
      });
      response.json({ outputs: job.outputs });
    } catch (error) {
      next(error);
    }
  });

  app.get("/", async (_request, response, next) => {
    try {
      response.type("html").send(await readPreviewAsset("index.html"));
    } catch (error) {
      next(error);
    }
  });

  app.get("/assets/preview.js", async (_request, response, next) => {
    try {
      response.type("application/javascript").send(await readPreviewAsset("preview.ts"));
    } catch (error) {
      next(error);
    }
  });

  app.get("/assets/preview.css", async (_request, response, next) => {
    try {
      response.type("text/css").send(await readPreviewAsset("preview.css"));
    } catch (error) {
      next(error);
    }
  });

  app.use("/vendor", express.static(path.join(projectRoot, "node_modules/mermaid/dist")));

  app.get("/events", (_request, response) => {
    if (!context.events) {
      response.status(404).end();
      return;
    }

    context.events.attachEventStream(response);
  });
}

async function readPreviewAsset(fileName: string): Promise<string> {
  const { readFile } = await import("node:fs/promises");
  return readFile(path.join(projectRoot, "src/preview", fileName), "utf8");
}
