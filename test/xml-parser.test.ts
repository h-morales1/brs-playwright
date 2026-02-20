import { describe, it, expect } from "@jest/globals";
import {
  parseAppsXml,
  parseActiveAppXml,
  parseDeviceInfoXml,
} from "../src/xml-parser.js";

describe("parseAppsXml", () => {
  it("parses multiple apps", () => {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<apps>
  <app id="dev" type="appl" version="1.0.0">My Channel</app>
  <app id="1234" type="appl" version="2.0.0">Another App</app>
</apps>`;
    const apps = parseAppsXml(xml);
    expect(apps).toEqual([
      { id: "dev", name: "My Channel", version: "1.0.0", type: "appl" },
      { id: "1234", name: "Another App", version: "2.0.0", type: "appl" },
    ]);
  });

  it("returns empty array for no apps", () => {
    expect(parseAppsXml("<apps></apps>")).toEqual([]);
  });

  it("handles apps without version or type", () => {
    const xml = `<apps><app id="dev">Test</app></apps>`;
    const apps = parseAppsXml(xml);
    expect(apps).toEqual([
      { id: "dev", name: "Test", version: undefined, type: undefined },
    ]);
  });
});

describe("parseActiveAppXml", () => {
  it("parses active app", () => {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<active-app>
  <app id="dev" type="appl" version="1.0.0">My Channel</app>
</active-app>`;
    const app = parseActiveAppXml(xml);
    expect(app).toEqual({
      id: "dev",
      name: "My Channel",
      version: "1.0.0",
      type: "appl",
    });
  });

  it("returns null for no active app", () => {
    expect(parseActiveAppXml("<active-app></active-app>")).toBeNull();
  });
});

describe("parseDeviceInfoXml", () => {
  it("parses device info fields", () => {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<device-info>
  <model-name>Roku Express</model-name>
  <software-version>11.5.0</software-version>
  <language>en</language>
  <country>US</country>
</device-info>`;
    const info = parseDeviceInfoXml(xml);
    expect(info["model-name"]).toBe("Roku Express");
    expect(info["software-version"]).toBe("11.5.0");
    expect(info["language"]).toBe("en");
    expect(info["country"]).toBe("US");
  });

  it("returns empty object for empty XML", () => {
    expect(parseDeviceInfoXml("")).toEqual({});
  });
});
