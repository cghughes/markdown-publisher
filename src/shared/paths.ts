import { access, mkdir, stat } from "node:fs/promises";
import path from "node:path";

import {
  invalidInputFile,
  missingInput,
  missingStylesheet,
  unreadableInput,
  unreadableStylesheet,
  outputUnwritable
} from "./errors.js";

export function resolvePath(inputPath: string, cwd = process.cwd()): string {
  return path.resolve(cwd, inputPath);
}

export async function assertReadableFile(filePath: string): Promise<string> {
  const resolved = resolvePath(filePath);

  let stats;
  try {
    stats = await stat(resolved);
  } catch {
    throw missingInput(resolved);
  }

  if (!stats.isFile()) {
    throw invalidInputFile(resolved);
  }

  try {
    await access(resolved);
  } catch {
    throw unreadableInput(resolved);
  }

  return resolved;
}

export async function assertReadableStylesheet(filePath: string): Promise<string> {
  const resolved = resolvePath(filePath);

  let stats;
  try {
    stats = await stat(resolved);
  } catch {
    throw missingStylesheet(resolved);
  }

  if (!stats.isFile()) {
    throw missingStylesheet(resolved);
  }

  try {
    await access(resolved);
  } catch {
    throw unreadableStylesheet(resolved);
  }

  return resolved;
}

export async function ensureOutputDirectory(directoryPath: string): Promise<string> {
  const resolved = resolvePath(directoryPath);
  await mkdir(resolved, { recursive: true });
  return resolved;
}

export function defaultOutputBase(sourcePath: string): string {
  const parsed = path.parse(sourcePath);
  return path.join(parsed.dir, parsed.name);
}

export function defaultExportDirectory(sourcePath: string, cwd = process.cwd()): string {
  const baseName = path.parse(sourcePath).name;
  return path.resolve(cwd, "export", baseName);
}

export async function resolveOutputFile(
  sourcePath: string,
  requestedOutput: string | undefined,
  extension: string
): Promise<string> {
  const outputPath = requestedOutput
    ? resolvePath(requestedOutput)
    : path.join(defaultExportDirectory(sourcePath), `${path.parse(sourcePath).name}.${extension}`);

  const parsed = path.parse(outputPath);
  const finalPath = parsed.ext ? outputPath : `${outputPath}.${extension}`;

  try {
    await mkdir(path.dirname(finalPath), { recursive: true });
    await access(path.dirname(finalPath));
  } catch (error) {
    throw outputUnwritable(finalPath, error instanceof Error ? error.message : undefined);
  }

  return finalPath;
}

export async function resolvePublishDirectory(sourcePath: string, requestedOutput?: string): Promise<string> {
  const directory = requestedOutput
    ? resolvePath(requestedOutput)
    : defaultExportDirectory(sourcePath);

  try {
    await mkdir(directory, { recursive: true });
    await access(directory);
  } catch (error) {
    throw outputUnwritable(directory, error instanceof Error ? error.message : undefined);
  }

  return directory;
}

export function diagramPngPath(outputDirectory: string, documentBaseName: string, diagramIndex: number): string {
  const padded = String(diagramIndex).padStart(2, "0");
  return path.join(outputDirectory, `${documentBaseName}-diagram-${padded}.png`);
}
