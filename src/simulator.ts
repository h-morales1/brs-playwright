import { EcpClient } from "./ecp-client.js";
import { InstallerClient } from "./installer-client.js";
import { RemoteControl } from "./remote-control.js";
import { ScreenshotCapture } from "./screenshot.js";
import {
  parseAppsXml,
  parseActiveAppXml,
  parseDeviceInfoXml,
} from "./xml-parser.js";
import type {
  SimulatorConfig,
  RokuKey,
  AppInfo,
  DeviceInfo,
  ScreenshotOptions,
} from "./types.js";
import { DEFAULT_CONFIG } from "./types.js";

export class RokuSimulator {
  private remote: RemoteControl;
  private screenshotCapture: ScreenshotCapture;

  constructor(
    private ecp: EcpClient,
    private installer: InstallerClient,
    config: SimulatorConfig,
  ) {
    this.remote = new RemoteControl(ecp, config);
    this.screenshotCapture = new ScreenshotCapture(installer);
  }

  // Remote control
  async press(
    key: RokuKey | RokuKey[],
    options?: { delay?: number },
  ): Promise<void> {
    return this.remote.press(key, options);
  }

  async holdKey(
    key: RokuKey,
    options: { duration: number },
  ): Promise<void> {
    return this.remote.holdKey(key, options);
  }

  async type(text: string, options?: { delay?: number }): Promise<void> {
    return this.remote.type(text, options);
  }

  // App management
  async install(filePath: string): Promise<string> {
    return this.installer.installPackage(filePath);
  }

  async launch(
    appId: string,
    params?: Record<string, string>,
  ): Promise<void> {
    return this.ecp.launchApp(appId, params);
  }

  async getApps(): Promise<AppInfo[]> {
    const xml = await this.ecp.queryApps();
    return parseAppsXml(xml);
  }

  async getActiveApp(): Promise<AppInfo | null> {
    const xml = await this.ecp.queryActiveApp();
    return parseActiveAppXml(xml);
  }

  async getDeviceInfo(): Promise<DeviceInfo> {
    const xml = await this.ecp.queryDeviceInfo();
    return parseDeviceInfoXml(xml);
  }

  // Screenshots
  async screenshot(options?: ScreenshotOptions): Promise<Buffer> {
    return this.screenshotCapture.capture(options);
  }

  // Lifecycle
  async close(): Promise<void> {
    // No persistent connections to close in the HTTP-based approach.
    // This method exists for API completeness and future extensibility.
  }
}

export async function connect(
  options?: Partial<SimulatorConfig>,
): Promise<RokuSimulator> {
  const config: SimulatorConfig = { ...DEFAULT_CONFIG, ...options };
  const ecp = new EcpClient(config);
  const installer = new InstallerClient(config);

  // Verify connectivity
  const ecpHealthy = await ecp.checkHealth();
  if (!ecpHealthy) {
    throw new Error(
      `Cannot connect to ECP at ${config.host}:${config.ecpPort}. Is brs-desktop running?`,
    );
  }

  const installerHealthy = await installer.checkHealth();
  if (!installerHealthy) {
    throw new Error(
      `Cannot connect to Web Installer at ${config.host}:${config.webPort}. Is brs-desktop running?`,
    );
  }

  return new RokuSimulator(ecp, installer, config);
}
