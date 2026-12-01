# Requirements: presentation-pass

## Introduction

The judging criteria are five equal 20% blocks: Potential Impact, Technological Implementation,
Design, Innovation/Idea, Presentation. Design is scored as "a complete, coherent product
experience, **not just a technical proof of concept** ... intuitive, polished, and intentional."

The product currently fails that sentence, and it is measurable rather than a matter of taste:
the entire visual system for both apps is **165 lines of CSS** across four shell components plus
two theme objects. `medium/ui` has no stylesheet of its own at all. Raw internals reach the
screen — `450.378919`, `Severity 0.766365`, `todo_age`, `Coverage note: this ledger is partial.
churn: 100 of 136 findings listed`, `Snapshot ID: 049ae8e3083514378aedb352a2017fbc306bd126`.

Both apps also fail to say what they are. A judge lands on a file tree and an empty text box,
with nothing stating the problem or the audience — which is Potential Impact, a second 20%.

The Debt Collector computes boss fights, interest and escalation levels, then renders them as a
bulleted list. The game exists in the data and not in the pixels.

## Scope

Presentation only. No change to analysis, verification, personas, providers or routes.

Out of scope, explicitly:
- Any change under `skeleton/` other than `skeleton/ui-shell/`.
- Any change to the verifier, the ingest, the signals, the MCP server or any API route.
- Any new API field. If a label needs data the API does not return, the label changes instead.
- Weakening the contrast tests, the axe tests, the coverage gate or the import contracts.
- Any component branching on theme identity (`medium/ui/test/theme.test.ts` scans for this).

## Requirements

### R1. No raw internals on screen
User story: As a judge opening the app for the first time, I want figures I can read at a glance,
so that the product reads as finished rather than as a debug view.

1. No floating-point figure renders with more than one decimal place.
2. Severity renders as a human band, not a float.
3. Analyzer ids (`churn`, `staleness`, `todo_age`) never render raw; each has a human label.
4. The coverage note states what is shown and what is withheld in one sentence, without
   per-analyzer counts.
5. The snapshot id renders abbreviated to its first seven characters, with the full value
   available on hover via `title`.
6. Every figure keeps its unit. Rounding changes the display only; `Finding.metrics` and all
   API payloads are untouched.

### R2. Each app says what it is
User story: As a judge with ninety seconds, I want to know what this is and who it is for before
I interact, so that I can score Potential Impact.

1. Each app renders a one-line statement of what it does, above the first interactive element.
2. The Medium renders, before any question is asked, at least three suggested questions that
   fill the input when activated.
3. Each suggestion is a real question from `medium/eval/questions.toml`, not invented copy.
4. Both statements are plain language: no "snapshot", "persona", "verifier" or "analyzer".

### R3. A visual system in the shell
User story: As a user of either app, I want a designed interface, so that the product feels
intentional.

1. `skeleton/ui-shell` defines spacing and type scales as CSS custom properties, and its
   components consume those rather than ad-hoc values.
2. Panels are surfaces: background, border, radius and elevation, all theme-driven.
3. Interactive elements have visible hover, focus-visible and disabled states.
4. Every colour pair in `REQUIRED_PAIRS` still meets `MIN_CONTRAST_RATIO`, in both themes.
5. No component references a theme id, and no app-specific name enters `skeleton/`.
6. Every existing shell, Medium and Debt Collector test still passes, axe included.

### R4. The Debt Collector plays like a game
User story: As a judge, I want the boss fights to be visible as boss fights, so that the concept
reads from the screen rather than from the README.

1. Each ledger entry renders as a card, not a list item.
2. A boss entry is visually distinct from an ordinary one, by more than a border.
3. Each card carries a bar whose fill is that debt's share of the outstanding total.
4. Settling a debt animates the bar to empty and puts the card into a settled state that is
   legible without colour alone.
5. The escalation level renders as a named state with its own treatment, not as the word
   `final` in a paragraph.
6. With `prefers-reduced-motion`, every animation above resolves instantly to its end state.

### R5. The Medium reads as a séance
User story: As a judge, I want the banishment to be the most striking thing on the screen, since
it is the whole idea.

1. Questions and answers render as distinct speakers, visually separated.
2. A banishment is the most prominent element in a turn: struck through, with its reason
   rendered as a badge carrying the reason code.
3. Citations render as chips, visually distinct from prose.
4. The possessed file in the tree is marked by more than a background colour.
5. With `prefers-reduced-motion`, the sweep still marks the possessed file without animating.

### R6. Nothing regresses
1. `uv run pytest -m "not network and not live"` stays green.
2. All three UI suites stay green, `pnpm build` succeeds in both apps, and `uv run lint-imports`
   reports 7 kept, 0 broken.
3. `./scripts/check-verify.sh` still reports 100%.
