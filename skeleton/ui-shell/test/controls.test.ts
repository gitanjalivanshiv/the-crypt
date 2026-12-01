import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { ledger, phosphor, themeToCssVars } from "../src";

const css = readFileSync(resolve(process.cwd(), "src/components/controls.css"), "utf8");

/** Declarations of the first rule whose selector contains `selector`. */
function rule(selector: string): string {
  const m = new RegExp(`[^{}]*${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[^{}]*\\{([^}]*)\\}`).exec(css);
  if (!m) throw new Error(`no rule for ${selector}`);
  return m[1] ?? "";
}

describe("control styles", () => {
  it("makes a disabled control distinguishable without colour", () => {
    expect(rule(":where(button:disabled) ")).toMatch(/text-decoration:\s*line-through/);
    expect(rule("input[type=\"text\"]:disabled")).toMatch(/opacity/);
  });

  it("renders a focus-visible outline", () => {
    const body = rule(":focus-visible");
    expect(body).toMatch(/outline:\s*var\(--crypt-outline-width\) solid/);
  });

  it("distinguishes primary by weight as well as fill", () => {
    expect(rule('[data-variant="primary"]')).toMatch(/font-weight:\s*700/);
  });

  it("derives the hover colour instead of theming it", () => {
    for (const theme of [phosphor, ledger]) {
      expect(themeToCssVars(theme)["--crypt-colour-panel-hover"]).toContain("color-mix(");
      expect(Object.keys(theme.colours)).not.toContain("panelHover");
    }
  });
});
