import path from "node:path";
import { fileURLToPath } from "node:url";

export function getProjectRoot(importMetaUrl: string): string {
  if (process.env.MP_PROJECT_ROOT) {
    return process.env.MP_PROJECT_ROOT;
  }

  const moduleDirectory = path.dirname(fileURLToPath(importMetaUrl));
  const distMarker = `${path.sep}dist${path.sep}src${path.sep}`;

  if (moduleDirectory.includes(distMarker)) {
    return path.resolve(moduleDirectory, "../../..");
  }

  return path.resolve(moduleDirectory, "../..");
}
