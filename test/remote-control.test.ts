import { jest, describe, it, expect, beforeEach } from "@jest/globals";
import { RemoteControl } from "../src/remote-control.js";
import type { EcpClient } from "../src/ecp-client.js";
import type { SimulatorConfig } from "../src/types.js";
import { DEFAULT_CONFIG } from "../src/types.js";

describe("RemoteControl", () => {
  let mockEcp: jest.Mocked<EcpClient>;
  let remote: RemoteControl;

  beforeEach(() => {
    mockEcp = {
      keypress: jest.fn<EcpClient["keypress"]>().mockResolvedValue(undefined),
    } as unknown as jest.Mocked<EcpClient>;
    const config: SimulatorConfig = { ...DEFAULT_CONFIG, keypressDelayMs: 10 };
    remote = new RemoteControl(mockEcp, config);
  });

  describe("press", () => {
    it("sends single keypress", async () => {
      await remote.press("Select");
      expect(mockEcp.keypress).toHaveBeenCalledWith("Select", "press");
      expect(mockEcp.keypress).toHaveBeenCalledTimes(1);
    });

    it("sends multiple keypresses with delay", async () => {
      await remote.press(["Down", "Down", "Select"], { delay: 10 });
      expect(mockEcp.keypress).toHaveBeenCalledTimes(3);
      expect(mockEcp.keypress).toHaveBeenNthCalledWith(1, "Down", "press");
      expect(mockEcp.keypress).toHaveBeenNthCalledWith(2, "Down", "press");
      expect(mockEcp.keypress).toHaveBeenNthCalledWith(3, "Select", "press");
    });
  });

  describe("holdKey", () => {
    it("sends keydown, waits, then keyup", async () => {
      const start = Date.now();
      await remote.holdKey("Fwd", { duration: 50 });
      const elapsed = Date.now() - start;

      expect(mockEcp.keypress).toHaveBeenCalledTimes(2);
      expect(mockEcp.keypress).toHaveBeenNthCalledWith(1, "Fwd", "down");
      expect(mockEcp.keypress).toHaveBeenNthCalledWith(2, "Fwd", "up");
      expect(elapsed).toBeGreaterThanOrEqual(40);
    });
  });

  describe("type", () => {
    it("sends Lit_ keypresses for each character", async () => {
      await remote.type("hi", { delay: 10 });
      expect(mockEcp.keypress).toHaveBeenCalledTimes(2);
      expect(mockEcp.keypress).toHaveBeenNthCalledWith(1, "Lit_h", "press");
      expect(mockEcp.keypress).toHaveBeenNthCalledWith(2, "Lit_i", "press");
    });

    it("handles empty string", async () => {
      await remote.type("");
      expect(mockEcp.keypress).not.toHaveBeenCalled();
    });
  });
});
