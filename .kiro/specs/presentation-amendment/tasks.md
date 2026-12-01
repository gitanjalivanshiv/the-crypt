# Implementation Plan: presentation-amendment

Two tasks. Appearance and copy only; if either grows beyond its listed files, stop.

- [ ] 1. Style the controls
  - New `skeleton/ui-shell/src/components/controls.css` per design section 1; import it where
    the shell's other component styles are imported so both apps inherit it.
  - `skeleton/ui-shell/src/theme/ThemeProvider.tsx`: derive `--c-panel-hover` with `color-mix`.
    Add no colour to any theme object.
  - `debt-collector/ui/src/App.tsx`: `data-variant="primary"` on "Serve notice" only.
  - `medium/ui/src/App.tsx`: `data-variant="primary"` on the submit control; the suggestion
    group becomes a wrapping flex row of left-aligned chips.
  - Tests: a disabled control is distinguishable without colour; focus-visible renders an
    outline; the existing contrast and axe tests stay green and unchanged.
  - Check: all three UI suites green, both apps build.
  - Model: Auto.
  - _Requirements: R1.1 to R1.6, R4.1_

- [ ] 2. Abbreviate the sha, and let a metric read as one phrase
  - `skeleton/ui-shell/src/components/ChatPanel.tsx`: snapshot id through `shortSha`, full value
    in `title`. Keep every testid.
  - `debt-collector/ui/src/App.tsx`: render `{figure(value)} {METRIC_UNITS[key] ?? key}`; drop
    the duplicated label; `list-style: none` on the metrics list.
  - Tests: a test asserting no rendered text in either app matches `/[0-9a-f]{40}/`; a test that
    a metric renders as "58 commits" and not "Commits: 58 commits".
  - Check: all three UI suites green, both apps build.
  - Model: Haiku.
  - _Requirements: R2.1, R2.2, R3.1, R3.2, R4.1_

## Before recording
`uv run pytest -m "not network and not live"`, `uv run ruff check .`, `uv run lint-imports`,
`./scripts/check-verify.sh`, and `pnpm test && pnpm build` in all three UI packages.
