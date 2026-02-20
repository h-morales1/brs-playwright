import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname } from "node:path";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";
import type { SnapshotOptions, SnapshotResult } from "./types.js";

export function compareScreenshots(
  actual: Buffer,
  expected: Buffer,
  options?: SnapshotOptions,
): SnapshotResult {
  const img1 = PNG.sync.read(actual);
  const img2 = PNG.sync.read(expected);

  if (img1.width !== img2.width || img1.height !== img2.height) {
    return {
      match: false,
      diffPixels: -1,
      diffPercentage: 100,
      diffImage: null,
    };
  }

  const { width, height } = img1;
  const diff = new PNG({ width, height });
  const diffPixels = pixelmatch(
    img1.data,
    img2.data,
    diff.data,
    width,
    height,
    {
      threshold: options?.threshold ?? 0.1,
      includeAA: options?.includeAA ?? false,
    },
  );

  const totalPixels = width * height;
  const diffPercentage = (diffPixels / totalPixels) * 100;

  return {
    match: diffPixels === 0,
    diffPixels,
    diffPercentage,
    diffImage: diffPixels > 0 ? PNG.sync.write(diff) : null,
  };
}

export function loadBaseline(path: string): Buffer | null {
  if (!existsSync(path)) return null;
  return readFileSync(path);
}

export function saveBaseline(path: string, data: Buffer): void {
  const dir = dirname(path);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
  writeFileSync(path, data);
}

export function saveDiff(path: string, data: Buffer): void {
  const dir = dirname(path);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
  writeFileSync(path, data);
}
