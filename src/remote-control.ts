import type { EcpClient } from "./ecp-client.js";
import type { RokuKey, SimulatorConfig } from "./types.js";
import { sleep } from "./types.js";

export class RemoteControl {
  constructor(
    private ecp: EcpClient,
    private config: SimulatorConfig,
  ) {}

  async press(
    key: RokuKey | RokuKey[],
    options?: { delay?: number },
  ): Promise<void> {
    const keys = Array.isArray(key) ? key : [key];
    const delay = options?.delay ?? this.config.keypressDelayMs;

    for (let i = 0; i < keys.length; i++) {
      await this.ecp.keypress(keys[i], "press");
      if (i < keys.length - 1) {
        await sleep(delay);
      }
    }
  }

  async holdKey(
    key: RokuKey,
    options: { duration: number },
  ): Promise<void> {
    await this.ecp.keypress(key, "down");
    await sleep(options.duration);
    await this.ecp.keypress(key, "up");
  }

  async type(text: string, options?: { delay?: number }): Promise<void> {
    const delay = options?.delay ?? 100;
    for (let i = 0; i < text.length; i++) {
      await this.ecp.keypress(`Lit_${text[i]}`, "press");
      if (i < text.length - 1) {
        await sleep(delay);
      }
    }
  }
}
