import { EventEmitter } from "node:events";
import type { Response } from "express";

export type PreviewEvent = "refresh" | "error";

export interface PreviewRefreshPayload {
  sourcePath: string;
  refreshedAt: Date;
}

export class PreviewEvents {
  private readonly emitter = new EventEmitter();

  onRefresh(listener: (payload: PreviewRefreshPayload) => void): () => void {
    this.emitter.on("refresh", listener);
    return () => this.emitter.off("refresh", listener);
  }

  emitRefresh(payload: PreviewRefreshPayload): void {
    this.emitter.emit("refresh", payload);
  }

  attachEventStream(response: Response): () => void {
    response.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive"
    });
    response.write("\n");

    const unsubscribe = this.onRefresh((payload) => {
      response.write(`event: refresh\n`);
      response.write(`data: ${JSON.stringify(payload)}\n\n`);
    });

    response.on("close", unsubscribe);
    return unsubscribe;
  }
}
