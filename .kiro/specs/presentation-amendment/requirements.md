# Requirements: presentation-amendment

## Introduction

Three defects found by opening both apps in a browser after `presentation-pass` landed. All
three are visible on the first screen a judge sees, and none is caught by the suites, because
the suites assert structure and the defects are appearance and copy.

1. **No form control is styled anywhere.** `grep` over every stylesheet in the repository
   returns no rule for `button` or `input`. Both apps therefore render system-default grey
   controls — "Serve notice", "Mark settled", "Show repayment plan", "Resurrect", the question
   box and the three suggestion buttons — on top of a designed surface. On the séance theme a
   grey chrome button on black is the single loudest unfinished signal left in the product.
   R3.3 of `presentation-pass` asked for hover, focus-visible and disabled states and got them
   on the elements that already had styling; it never said the controls themselves must be
   themed, so they were not.

2. **The full snapshot sha still renders.** `shortSha` is applied in both app headers, but
   `ChatPanel.tsx:57` renders `Snapshot ID: {result.snapshot_id}` — all forty characters,
   inside the panel holding the banishment, which is the shot the video is built around.

3. **Metric labels duplicate their units.** `App.tsx:92` renders
   `{metricLabel(key)}: {figure(value)} {METRIC_UNITS[key]}`, so the card reads
   "Commits: 58 commits" and "Authors: 9 distinct authors".

## Scope

Appearance and copy only. No new behaviour, no API change, no new dependency.

Out of scope: anything outside `skeleton/ui-shell/src`, `debt-collector/ui/src` and
`medium/ui/src`; any change to a colour already in a theme; any change to a testid.

## Requirements

### R1. Controls are part of the design
1. The shell styles `button` and `input` from theme tokens: surface, border, radius, padding
   from the spacing scale, and the theme's own font.
2. Each has a visible hover, focus-visible, active and disabled state, and disabled is legible
   without relying on colour alone.
3. A primary action reads as primary and a secondary action does not, without either being
   distinguished by colour alone.
4. Styling is applied by element and token, not by app or theme id, so both themes inherit it
   and `medium/ui/test/theme.test.ts`'s scan still passes.
5. Text and background of every control state still meet `MIN_CONTRAST_RATIO` in both themes.
6. The three suggestion buttons in the Medium render as a readable group, each on one line at
   the default width, rather than as three differently-sized grey slabs.

### R2. The abbreviated sha everywhere
1. `ChatPanel` renders the snapshot id through `shortSha`, with the full value in `title`.
2. No rendered text in either app contains a forty-character hexadecimal string.

### R3. A metric reads as one phrase
1. A metric renders its label and figure once: "58 commits", not "Commits: 58 commits".
2. The rendered list no longer shows default list markers.

### R4. Nothing regresses
1. All three UI suites stay green, axe included, and both apps build.
2. `uv run pytest -m "not network and not live"`, `uv run ruff check .` and
   `uv run lint-imports` stay green.
