/// <reference types="vitest" />
import { readFileSync } from "node:fs";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const API = process.env.MEDIUM_API_URL ?? "http://127.0.0.1:8000";

/**
 * The deployed demo must work from a bare URL. A judge follows the submission link with no
 * query string, and before this they landed on `missing_ref`. A retained snapshot's ref IS
 * its commit sha (`Retention.retained_ref` returns the snapshot id), so the pinned
 * patient's commit is the ref to open on. Read from demo/patient.json rather than copied,
 * so the pinned snapshot has one source of truth.
 */
const patient = JSON.parse(
  readFileSync(new URL("../../demo/patient.json", import.meta.url), "utf8"),
) as { primary: { commit: string } };
const DEFAULT_REF = process.env.VITE_DEFAULT_REF ?? patient.primary.commit;

/**
 * The empty state offers real questions from the eval set, not invented copy. Read at build
 * time from medium/eval/questions.toml so that file stays the single source of truth.
 */
const SUGGESTED_IDS = ["churn-1", "stale-1", "todo-1"];
const questionsToml = readFileSync(
  new URL("../eval/questions.toml", import.meta.url),
  "utf8",
);
const SUGGESTED_QUESTIONS = SUGGESTED_IDS.map((id) => {
  const m = new RegExp(`id\\s*=\\s*"${id}"[^\\[]*?\\ntext\\s*=\\s*"((?:[^"\\\\]|\\\\.)*)"`).exec(
    questionsToml,
  );
  if (!m) throw new Error(`questions.toml has no question with id ${id}`);
  return { id, text: JSON.parse(`"${m[1]}"`) as string };
});

export default defineConfig({
  define: {
    __DEFAULT_REF__: JSON.stringify(DEFAULT_REF),
    __SUGGESTED_QUESTIONS__: JSON.stringify(SUGGESTED_QUESTIONS),
  },
  plugins: [react()],
  server: {
    proxy: {
      "/snapshots": API,
      "/medium": API,
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
  },
});
