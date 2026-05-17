import { access, mkdir, stat } from "node:fs/promises";
import path from "node:path";

import {
  invalidInputFile,
  missingInput,
  missingStylesheet,
  unreadableInput,
  unreadableStylesheet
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
