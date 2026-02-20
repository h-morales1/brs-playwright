export interface SimulatorConfig {
  host: string;
  ecpPort: number;
  webPort: number;
  webPassword: string;
  screenshotDelayMs: number;
  keypressDelayMs: number;
}

export const DEFAULT_CONFIG: SimulatorConfig = {
  host: "127.0.0.1",
  ecpPort: 8060,
  webPort: 8888,
  webPassword: "rokudev",
  screenshotDelayMs: 500,
  keypressDelayMs: 300,
};

export type RokuKey =
  | "Home"
  | "Rev"
  | "Fwd"
  | "Play"
  | "Select"
  | "Left"
  | "Right"
  | "Down"
  | "Up"
  | "Back"
  | "InstantReplay"
  | "Info"
  | "Backspace"
  | "Search"
  | "Enter"
  | "VolumeUp"
  | "VolumeDown"
  | "VolumeMute";

export interface AppInfo {
  id: string;
  name: string;
  version?: string;
  type?: string;
}

export interface DeviceInfo {
  [key: string]: string;
}

export interface ScreenshotOptions {
  /** Wait for screen to settle before capturing. Value is settle timeout in ms. */
  settle?: number;
  /** Threshold for pixel difference when checking settle (0-1). Default 0. */
  settleThreshold?: number;
}

export interface SnapshotOptions {
  /** Pixel matching threshold (0-1). Lower is stricter. Default 0.1. */
  threshold?: number;
  /** Include anti-aliasing detection. Default false. */
  includeAA?: boolean;
}

export interface SnapshotResult {
  match: boolean;
  diffPixels: number;
  diffPercentage: number;
  diffImage: Buffer | null;
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
