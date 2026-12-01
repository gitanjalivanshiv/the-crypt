/**
 * The empty state offers three real questions from medium/eval/questions.toml (R2.2, R2.3).
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";

import { App } from "../src/App";

const toml = readFileSync(resolve(process.cwd(), "../eval/questions.toml"), "utf8");

function tomlText(id: string): string {
  const block = toml.split("[[questions]]").find((b) => b.includes(`id = "${id}"`));
  const m = /text\s*=\s*"((?:[^"\\]|\\.)*)"/.exec(block ?? "");
  if (!m) throw new Error(`no question ${id}`);
  return JSON.parse(`"${m[1]}"`) as string;
}

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("suggested questions", () => {
  it("equal the questions in questions.toml", () => {
    expect(__SUGGESTED_QUESTIONS__.map((q) => q.id)).toEqual(["churn-1", "stale-1", "todo-1"]);
    for (const q of __SUGGESTED_QUESTIONS__) expect(q.text).toBe(tomlText(q.id));
  });

  it("fill the input when clicked, and the empty state passes axe", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) =>
        url.includes("/findings")
          ? json({ snapshot_id: "s", findings: [] })
          : json({ meta: { licence: "MIT" }, analyzers: [] }),
      ),
    );
    const { container } = render(<App snapshotRef="snap-1" />);
    const first = __SUGGESTED_QUESTIONS__[0]!;
    await userEvent.click(screen.getByRole("button", { name: first.text }));
    expect((screen.getByLabelText("Ask the spirit") as HTMLInputElement).value).toBe(first.text);
    expect((await axe(container)).violations).toEqual([]);
  });
});
