import { jest, describe, it, expect, beforeEach, afterEach } from "@jest/globals";
import { EcpClient } from "../src/ecp-client.js";
import type { SimulatorConfig } from "../src/types.js";
import { DEFAULT_CONFIG } from "../src/types.js";

const config: SimulatorConfig = { ...DEFAULT_CONFIG };

describe("EcpClient", () => {
  let client: EcpClient;
  let originalFetch: typeof globalThis.fetch;
  let mockFetch: jest.MockedFunction<typeof globalThis.fetch>;

  beforeEach(() => {
    originalFetch = globalThis.fetch;
    mockFetch = jest.fn() as jest.MockedFunction<typeof globalThis.fetch>;
    globalThis.fetch = mockFetch;
    client = new EcpClient(config);
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  describe("keypress", () => {
    it("sends POST to /keypress/<key>", async () => {
      mockFetch.mockResolvedValue(new Response("", { status: 200 }));
      await client.keypress("Select");
      expect(mockFetch).toHaveBeenCalledWith(
        "http://127.0.0.1:8060/keypress/Select",
        expect.objectContaining({ method: "POST" }),
      );
    });

    it("sends POST to /keydown/<key> for down action", async () => {
      mockFetch.mockResolvedValue(new Response("", { status: 200 }));
      await client.keypress("Fwd", "down");
      expect(mockFetch).toHaveBeenCalledWith(
        "http://127.0.0.1:8060/keydown/Fwd",
        expect.objectContaining({ method: "POST" }),
      );
    });

    it("sends POST to /keyup/<key> for up action", async () => {
      mockFetch.mockResolvedValue(new Response("", { status: 200 }));
      await client.keypress("Fwd", "up");
      expect(mockFetch).toHaveBeenCalledWith(
        "http://127.0.0.1:8060/keyup/Fwd",
        expect.objectContaining({ method: "POST" }),
      );
    });

    it("throws on non-2xx status", async () => {
      mockFetch.mockResolvedValue(new Response("", { status: 500 }));
      await expect(client.keypress("Select")).rejects.toThrow(
        "Keypress failed with status 500",
      );
    });

    it("encodes special characters in key name", async () => {
      mockFetch.mockResolvedValue(new Response("", { status: 200 }));
      await client.keypress("Lit_a");
      expect(mockFetch).toHaveBeenCalledWith(
        "http://127.0.0.1:8060/keypress/Lit_a",
        expect.objectContaining({ method: "POST" }),
      );
    });
  });

  describe("queryDeviceInfo", () => {
    it("returns XML response body", async () => {
      const xml = "<device-info><model-name>Roku</model-name></device-info>";
      mockFetch.mockResolvedValue(new Response(xml, { status: 200 }));
      const result = await client.queryDeviceInfo();
      expect(result).toBe(xml);
    });
  });

  describe("queryApps", () => {
    it("sends GET to /query/apps", async () => {
      mockFetch.mockResolvedValue(new Response("<apps/>", { status: 200 }));
      await client.queryApps();
      expect(mockFetch).toHaveBeenCalledWith(
        "http://127.0.0.1:8060/query/apps",
        expect.objectContaining({ method: "GET" }),
      );
    });
  });

  describe("queryActiveApp", () => {
    it("sends GET to /query/active-app", async () => {
      mockFetch.mockResolvedValue(
        new Response("<active-app/>", { status: 200 }),
      );
      await client.queryActiveApp();
      expect(mockFetch).toHaveBeenCalledWith(
        "http://127.0.0.1:8060/query/active-app",
        expect.objectContaining({ method: "GET" }),
      );
    });
  });

  describe("launchApp", () => {
    it("sends POST to /launch/<id>", async () => {
      mockFetch.mockResolvedValue(new Response("", { status: 200 }));
      await client.launchApp("dev");
      expect(mockFetch).toHaveBeenCalledWith(
        "http://127.0.0.1:8060/launch/dev",
        expect.objectContaining({ method: "POST" }),
      );
    });

    it("appends query params", async () => {
      mockFetch.mockResolvedValue(new Response("", { status: 200 }));
      await client.launchApp("dev", { contentId: "123" });
      expect(mockFetch).toHaveBeenCalledWith(
        "http://127.0.0.1:8060/launch/dev?contentId=123",
        expect.objectContaining({ method: "POST" }),
      );
    });

    it("throws on non-2xx status", async () => {
      mockFetch.mockResolvedValue(new Response("", { status: 404 }));
      await expect(client.launchApp("missing")).rejects.toThrow(
        "Launch failed with status 404",
      );
    });
  });

  describe("checkHealth", () => {
    it("returns true on success", async () => {
      mockFetch.mockResolvedValue(new Response("", { status: 200 }));
      expect(await client.checkHealth()).toBe(true);
    });

    it("returns false on network error", async () => {
      mockFetch.mockRejectedValue(new Error("ECONNREFUSED"));
      expect(await client.checkHealth()).toBe(false);
    });
  });
});
