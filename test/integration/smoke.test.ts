/**
 * Integration smoke test — requires a running brs-desktop simulator.
 *
 * Run with: npm run test:integration
 *
 * Skipped by default in unit test runs.
 */
import { describe, it, expect } from "@jest/globals";
import { connect } from "../../src/index.js";
import { compareScreenshots } from "../../src/snapshot.js";

describe("Smoke test against running brs-desktop", () => {
  it("connects, gets device info, and captures a screenshot", async () => {
    const sim = await connect();

    // Device info
    const info = await sim.getDeviceInfo();
    expect(info).toBeDefined();
    expect(typeof info).toBe("object");

    // Apps list
    const apps = await sim.getApps();
    expect(Array.isArray(apps)).toBe(true);

    // Screenshot
    const shot = await sim.screenshot();
    expect(shot).toBeInstanceOf(Buffer);
    expect(shot.length).toBeGreaterThan(100);

    // Send a key and take another screenshot
    await sim.press("Home");
    const shot2 = await sim.screenshot();
    expect(shot2).toBeInstanceOf(Buffer);

    // Compare the two screenshots
    const diff = compareScreenshots(shot, shot2);
    expect(typeof diff.diffPercentage).toBe("number");

    await sim.close();
  });
});
