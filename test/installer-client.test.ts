import { jest, describe, it, expect, beforeEach, afterEach } from "@jest/globals";
import { InstallerClient } from "../src/installer-client.js";
import type { SimulatorConfig } from "../src/types.js";
import { DEFAULT_CONFIG } from "../src/types.js";

const config: SimulatorConfig = { ...DEFAULT_CONFIG, screenshotDelayMs: 10 };

describe("InstallerClient", () => {
  let client: InstallerClient;
  let originalFetch: typeof globalThis.fetch;
  let mockFetch: jest.MockedFunction<typeof globalThis.fetch>;

  beforeEach(() => {
    originalFetch = globalThis.fetch;
    mockFetch = jest.fn() as jest.MockedFunction<typeof globalThis.fetch>;
    globalThis.fetch = mockFetch;
    client = new InstallerClient(config);
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  describe("checkHealth", () => {
    it("returns true on 200", async () => {
      mockFetch.mockResolvedValue(new Response("", { status: 200 }));
      expect(await client.checkHealth()).toBe(true);
    });

    it("returns true on 401 (digest auth required = server is up)", async () => {
      mockFetch.mockResolvedValue(new Response("", { status: 401 }));
      expect(await client.checkHealth()).toBe(true);
    });

    it("returns false on connection error", async () => {
      mockFetch.mockRejectedValue(new Error("ECONNREFUSED"));
      expect(await client.checkHealth()).toBe(false);
    });
  });

  describe("captureScreenshot", () => {
    it("performs POST then GET to retrieve screenshot", async () => {
      const pngData = Buffer.from("fake-png-data");

      // Call 1: POST /plugin_inspect → 401 (get challenge)
      // Call 2: POST /plugin_inspect with auth → 200
      // Call 3: GET /pkgs/dev.png → 200 with image data
      mockFetch
        .mockResolvedValueOnce(
          new Response("", {
            status: 401,
            headers: {
              "www-authenticate":
                'Digest realm="rokudev", nonce="abc123", qop="auth", opaque="xyz"',
            },
          }),
        )
        .mockResolvedValueOnce(new Response("ok", { status: 200 }))
        .mockResolvedValueOnce(
          new Response(pngData, {
            status: 200,
            headers: { "content-type": "image/png" },
          }),
        );

      const screenshot = await client.captureScreenshot();
      expect(screenshot).toBeInstanceOf(Buffer);
      expect(mockFetch).toHaveBeenCalledTimes(3);
    });

    it("falls back to .jpg if .png not found", async () => {
      const jpgData = Buffer.from("fake-jpg-data");

      mockFetch
        // POST challenge
        .mockResolvedValueOnce(
          new Response("", {
            status: 401,
            headers: {
              "www-authenticate":
                'Digest realm="rokudev", nonce="abc123", qop="auth", opaque="xyz"',
            },
          }),
        )
        // POST with auth
        .mockResolvedValueOnce(new Response("ok", { status: 200 }))
        // GET .png fails
        .mockResolvedValueOnce(new Response("", { status: 404 }))
        // GET .jpg succeeds
        .mockResolvedValueOnce(
          new Response(jpgData, {
            status: 200,
            headers: { "content-type": "image/jpeg" },
          }),
        );

      const screenshot = await client.captureScreenshot();
      expect(screenshot).toBeInstanceOf(Buffer);
      expect(mockFetch).toHaveBeenCalledTimes(4);
    });
  });
});
