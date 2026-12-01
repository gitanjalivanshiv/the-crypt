# Implementation Plan: presentation-pass

Five tasks, ordered so that stopping after any one of them leaves the product better than before.
If this list grows, the scope has drifted: cut the spec rather than add a task.

**If you only have an hour, run 1 and 2.** They are standalone, they need no design judgement,
and they remove the two loudest "proof of concept" signals: unrounded floats and an app that
never says what it is.

Tasks 4 and 5 depend on task 3. Do not start them before it.

- [x] 1. Human numbers and labels
  - New `skeleton/ui-shell/src/format.ts`: `figure`, `whole`, `severityBand`, `shortSha` per
    design section 2. Export from `src/index.ts`.
  - New `debt-collector/ui/src/labels.ts`: the three analyzer labels. The shell must not learn
    the analyzer set.
  - `debt-collector/ui/src/App.tsx`: every figure through `figure`/`whole`; severity through
    `severityBand`; `METRIC_UNITS` keys rendered through `labels.ts`; the coverage note reduced
    to one sentence; the snapshot id through `shortSha` with the full value in `title`.
  - `medium/ui/src/App.tsx`: snapshot id through `shortSha` with `title`.
  - Tests: `format.ts` unit tests including the four severity boundaries and a negative; a
    Debt Collector test asserting no rendered text matches `/\d+\.\d{2,}/`.
  - Check: all three UI suites green, `pnpm build` green in both apps.
  - Model: Haiku.
  - _Requirements: R1.1 to R1.6, R6.2_

- [x] 2. Say what each app is, and offer the first question
  - `medium/ui/vite.config.ts`: read `medium/eval/questions.toml` at build time, inject ids
    `churn-1`, `stale-1`, `todo-1` as `__SUGGESTED_QUESTIONS__`, mirroring `__DEFAULT_REF__`.
    Declare it in `src/globals.d.ts`.
  - `medium/ui/src/App.tsx`: tagline under the `<h1>`; before the first turn, render the three
    suggestions as buttons that fill the input.
  - `debt-collector/ui/src/App.tsx`: tagline under the `<h1>`.
  - Copy is in design section 3. Do not invent alternatives.
  - Tests: a test asserting the baked questions still equal the TOML; a test that clicking a
    suggestion fills the input; axe passes on the empty state.
  - Check: all three UI suites green.
  - Model: Haiku.
  - _Requirements: R2.1 to R2.4, R6.2_

- [x] 3. A visual system in the shell
  - `skeleton/ui-shell/src/theme/types.ts`: add `panelEdge` to `ThemeColours`. Do **not** add it
    to `REQUIRED_PAIRS`.
  - `medium/ui/src/theme/seance.ts` and `debt-collector/ui/src/theme/ledger.ts`: add `panelEdge`.
    Change no existing colour, so the contrast tests cannot move.
  - `skeleton/ui-shell/src/theme/ThemeProvider.tsx`: emit the spacing and type scales and the
    derived `--radius`, `--border`, `--elevation` per design section 1.
  - The four component stylesheets: consume the scales; add hover, focus-visible and disabled
    states. No hard-coded px remains.
  - Tests: a test asserting every component stylesheet is free of hard-coded `px` outside the
    token definitions; existing contrast and axe tests unchanged and still green.
  - Check: shell lint and tests green; both apps still build; `uv run lint-imports` 7 kept.
  - Model: Auto.
  - _Requirements: R3.1 to R3.6, R6.2_

- [x] 4. The Debt Collector plays like a game (needs task 3)
  - `debt-collector/ui/src/App.tsx` and `boss.css`: `LedgerRow` becomes the card in design
    section 4 — boss badge plus heavier border plus larger card, a share bar, a settle
    transition, a `SETTLED` stamp, and the escalation banner with its four named states.
  - Animations respect `prefers-reduced-motion` by setting the duration to `0ms`, so the end
    state is identical and no test special-cases motion.
  - Tests: boss and non-boss render distinguishably without reference to colour; the bar's width
    is the expected share; settling reaches the settled state; the escalation banner renders the
    level by name; axe passes.
  - Check: Debt Collector suite green, `pnpm build` green.
  - Model: Auto.
  - _Requirements: R4.1 to R4.6, R6.2_

- [x] 5. The Medium reads as a séance (needs task 3)
  - `skeleton/ui-shell/src/components/ChatPanel.tsx` and its stylesheet: speaker rows, the
    banishment block with its reason-code badge, citation chips. Keep `data-testid="banishment"`
    and every existing testid.
  - `skeleton/ui-shell/src/components/FileTree.tsx`: the possessed file gains a marker and a left
    border, so it is not distinguished by colour alone.
  - Tests: the banishment's reason code renders as a badge; a citation renders as a chip; the
    possessed file is marked without colour; axe passes; existing ChatPanel tests unchanged.
  - Check: shell and Medium suites green, `pnpm build` green.
  - Model: Auto.
  - _Requirements: R5.1 to R5.5, R6.2_

## Before recording

Run all of it once: `uv run pytest -m "not network and not live"`, `uv run ruff check .`,
`uv run lint-imports`, `./scripts/check-verify.sh`, and `pnpm test && pnpm build` in each of the
three UI packages. Then follow `docs/DEMO-RUNBOOK.md`.

## Notes
- No task changes an API payload, so `scripts/gen-ts-types.sh --check` cannot drift.
- No task touches `skeleton/verify/`, so the 100% gate cannot move.
- No component may branch on a theme id; `medium/ui/test/theme.test.ts` scans for exactly that.
