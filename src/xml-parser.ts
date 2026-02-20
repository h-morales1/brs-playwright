import type { AppInfo, DeviceInfo } from "./types.js";

function extractAttr(tag: string, attr: string): string {
  const match = tag.match(new RegExp(`${attr}="([^"]*)"`, "i"));
  return match?.[1] ?? "";
}

export function parseAppsXml(xml: string): AppInfo[] {
  const apps: AppInfo[] = [];
  const appRegex = /<app\b([^>]*)>([^<]*)<\/app>/gi;
  let match;
  while ((match = appRegex.exec(xml)) !== null) {
    const attrs = match[1];
    const name = match[2].trim();
    apps.push({
      id: extractAttr(attrs, "id"),
      name,
      version: extractAttr(attrs, "version") || undefined,
      type: extractAttr(attrs, "type") || undefined,
    });
  }
  return apps;
}

export function parseActiveAppXml(xml: string): AppInfo | null {
  const match = xml.match(/<app\b([^>]*)>([^<]*)<\/app>/i);
  if (!match) return null;
  const attrs = match[1];
  const name = match[2].trim();
  return {
    id: extractAttr(attrs, "id"),
    name,
    version: extractAttr(attrs, "version") || undefined,
    type: extractAttr(attrs, "type") || undefined,
  };
}

export function parseDeviceInfoXml(xml: string): DeviceInfo {
  const info: DeviceInfo = {};
  const tagRegex = /<([a-z-]+)>([^<]*)<\/\1>/gi;
  let match;
  while ((match = tagRegex.exec(xml)) !== null) {
    info[match[1]] = match[2].trim();
  }
  return info;
}
