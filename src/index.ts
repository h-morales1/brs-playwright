export { connect, RokuSimulator } from "./simulator.js";
export { compareScreenshots, loadBaseline, saveBaseline, saveDiff } from "./snapshot.js";
export { EcpClient } from "./ecp-client.js";
export { InstallerClient } from "./installer-client.js";
export type {
  SimulatorConfig,
  RokuKey,
  AppInfo,
  DeviceInfo,
  ScreenshotOptions,
  SnapshotOptions,
  SnapshotResult,
} from "./types.js";
export { DEFAULT_CONFIG } from "./types.js";
