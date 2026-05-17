import { EventEmitter } from "node:events";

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
}
