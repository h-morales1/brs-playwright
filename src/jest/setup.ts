import { expect } from "@jest/globals";
import { screenshotMatchers } from "./matchers.js";
import type { MatcherOptions } from "./matchers.js";

expect.extend(screenshotMatchers as any);

declare module "@jest/expect" {
  interface Matchers<R> {
    toMatchScreenshot(name: string, options?: MatcherOptions): R;
  }
}
