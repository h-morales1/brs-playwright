import { dirname, join } from "node:path";
import { compareScreenshots, loadBaseline, saveBaseline, saveDiff } from "../snapshot.js";
import type { SnapshotOptions } from "../types.js";

export interface MatcherOptions extends SnapshotOptions {
  /** Directory for baseline images. Default: __screenshots__ next to test file. */
  baselineDir?: string;
  /** Directory for diff images. Default: __screenshots__/__diffs__ */
  diffDir?: string;
  /** Update baselines instead of comparing. Default: false. */
  update?: boolean;
}

export const screenshotMatchers = {
  async toMatchScreenshot(
    this: { testPath?: string },
    received: Buffer,
    name: string,
    options?: MatcherOptions,
  ) {
    const testDir = this.testPath ? dirname(this.testPath) : process.cwd();
    const baselineDir = options?.baselineDir ?? join(testDir, "__screenshots__");
    const diffDir = options?.diffDir ?? join(baselineDir, "__diffs__");
    const baselinePath = join(baselineDir, name);
    const diffPath = join(diffDir, name);
    const update = options?.update ?? process.env.UPDATE_SCREENSHOTS === "true";

    if (update) {
      saveBaseline(baselinePath, received);
      return {
        pass: true,
        message: () => `Baseline updated: ${baselinePath}`,
      };
    }

    const baseline = loadBaseline(baselinePath);
    if (!baseline) {
      saveBaseline(baselinePath, received);
      return {
        pass: true,
        message: () => `New baseline created: ${baselinePath}`,
      };
    }

    const result = compareScreenshots(received, baseline, {
      threshold: options?.threshold,
      includeAA: options?.includeAA,
    });

    if (!result.match && result.diffImage) {
      saveDiff(diffPath, result.diffImage);
    }

    return {
      pass: result.match,
      message: () =>
        result.match
          ? `Screenshot matches baseline "${name}"`
          : `Screenshot does not match baseline "${name}": ${result.diffPixels} pixels differ (${result.diffPercentage.toFixed(2)}%). Diff saved to ${diffPath}`,
    };
  },
};
