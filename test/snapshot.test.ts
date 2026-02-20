import { describe, it, expect, beforeEach, afterEach } from "@jest/globals";
import { mkdtempSync, rmSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { PNG } from "pngjs";
import {
  compareScreenshots,
  loadBaseline,
  saveBaseline,
  saveDiff,
} from "../src/snapshot.js";

function createSolidPng(
  width: number,
  height: number,
  r: number,
  g: number,
  b: number,
): Buffer {
  const png = new PNG({ width, height });
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (width * y + x) << 2;
      png.data[idx] = r;
      png.data[idx + 1] = g;
      png.data[idx + 2] = b;
      png.data[idx + 3] = 255;
    }
  }
  return PNG.sync.write(png);
}

describe("compareScreenshots", () => {
  it("reports match for identical images", () => {
    const img = createSolidPng(10, 10, 255, 0, 0);
    const result = compareScreenshots(img, img);
    expect(result.match).toBe(true);
    expect(result.diffPixels).toBe(0);
    expect(result.diffPercentage).toBe(0);
    expect(result.diffImage).toBeNull();
  });

  it("reports mismatch for different images", () => {
    const red = createSolidPng(10, 10, 255, 0, 0);
    const blue = createSolidPng(10, 10, 0, 0, 255);
    const result = compareScreenshots(red, blue);
    expect(result.match).toBe(false);
    expect(result.diffPixels).toBeGreaterThan(0);
    expect(result.diffPercentage).toBeGreaterThan(0);
    expect(result.diffImage).toBeInstanceOf(Buffer);
  });

  it("reports mismatch for different dimensions", () => {
    const small = createSolidPng(10, 10, 255, 0, 0);
    const large = createSolidPng(20, 20, 255, 0, 0);
    const result = compareScreenshots(small, large);
    expect(result.match).toBe(false);
    expect(result.diffPixels).toBe(-1);
    expect(result.diffPercentage).toBe(100);
  });
});

describe("file helpers", () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = mkdtempSync(join(tmpdir(), "brs-pw-test-"));
  });

  afterEach(() => {
    rmSync(tmpDir, { recursive: true, force: true });
  });

  it("loadBaseline returns null for missing file", () => {
    expect(loadBaseline(join(tmpDir, "nonexistent.png"))).toBeNull();
  });

  it("saveBaseline creates directories and writes file", () => {
    const data = Buffer.from("test-data");
    const path = join(tmpDir, "sub", "dir", "baseline.png");
    saveBaseline(path, data);
    expect(readFileSync(path).toString()).toBe("test-data");
  });

  it("loadBaseline reads saved file", () => {
    const data = createSolidPng(5, 5, 0, 255, 0);
    const path = join(tmpDir, "baseline.png");
    saveBaseline(path, data);
    const loaded = loadBaseline(path);
    expect(loaded).toEqual(data);
  });

  it("saveDiff creates directories and writes file", () => {
    const data = Buffer.from("diff-data");
    const path = join(tmpDir, "diffs", "diff.png");
    saveDiff(path, data);
    expect(existsSync(path)).toBe(true);
  });
});
