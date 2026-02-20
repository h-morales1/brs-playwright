import type { InstallerClient } from "./installer-client.js";
import type { ScreenshotOptions } from "./types.js";
import { sleep } from "./types.js";
import { compareScreenshots } from "./snapshot.js";

export class ScreenshotCapture {
  constructor(private installer: InstallerClient) {}

  async capture(options?: ScreenshotOptions): Promise<Buffer> {
    const shot = await this.installer.captureScreenshot();

    if (!options?.settle) {
      return shot;
    }

    // Settle logic: take screenshots until two consecutive ones match
    const threshold = options.settleThreshold ?? 0;
    const deadline = Date.now() + options.settle;
    let previous = shot;

    while (Date.now() < deadline) {
      await sleep(200);
      const current = await this.installer.captureScreenshot();
      const result = compareScreenshots(previous, current, { threshold });
      if (result.match) {
        return current;
      }
      previous = current;
    }

    // Return the last screenshot even if not fully settled
    return previous;
  }
}
