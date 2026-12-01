// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const dir = resolve(import.meta.dirname, "..", "src", "components");
const sheets = readdirSync(dir).filter((f) => f.endsWith(".css"));

describe("component stylesheets use tokens (R3)", () => {
  it("finds the four component stylesheets", () => {
    expect(sheets).toHaveLength(4);
  });
  it.each(sheets)("%s has no hard-coded px", (name) => {
    const css = readFileSync(join(dir, name), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(css.match(/-?\d*\.?\d+px\b/g) ?? []).toEqual([]);
  });
});
