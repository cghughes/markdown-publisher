import { watch, type FSWatcher } from "chokidar";

import { createPreviewOptions, type PreviewOptions } from "../shared/config.js";
import { loadMarkdownDocument } from "../render/markdown.js";
import { loadStylesheets } from "../render/stylesheets.js";
import type { PreviewSession } from "../render/document-model.js";
import { createServer, type ServerInstance } from "./app.js";
import { PreviewEvents } from "./preview-events.js";

export interface RunningPreviewSession {
  url: string;
  getSession(): Promise<PreviewSession>;
  close(): Promise<void>;
}

export async function startPreviewSession(
  inputFile: string,
  options: Partial<PreviewOptions> = {}
): Promise<RunningPreviewSession> {
  const previewOptions = createPreviewOptions(inputFile, options);
  const events = new PreviewEvents();

  const getSession = async (): Promise<PreviewSession> => ({
    document: await loadMarkdownDocument(previewOptions.inputFile),
    stylesheets: await loadStylesheets({
      documentStylesheetPath: previewOptions.documentStyle,
      diagramStylesheetPath: previewOptions.diagramStyle
    }),
    host: previewOptions.host,
    port: previewOptions.port,
    status: "ready",
    lastRefreshAt: new Date()
  });

  await getSession();

  const server = await createServer({
    host: previewOptions.host,
    port: previewOptions.port,
    getSession,
    events
  });

  const watcher = watch(previewOptions.inputFile, {
    ignoreInitial: true,
    awaitWriteFinish: {
      stabilityThreshold: 100,
      pollInterval: 50
    }
  });

  await new Promise<void>((resolve, reject) => {
    watcher.once("ready", resolve);
    watcher.once("error", reject);
  });

  watcher.on("change", () => {
    events.emitRefresh({
      sourcePath: previewOptions.inputFile,
      refreshedAt: new Date()
    });
  });

  return {
    url: server.url,
    getSession,
    close: async () => {
      await closeWatcher(watcher);
      await closeServer(server);
    }
  };
}

async function closeWatcher(watcher: FSWatcher): Promise<void> {
  await watcher.close();
}

async function closeServer(server: ServerInstance): Promise<void> {
  await server.close();
}
