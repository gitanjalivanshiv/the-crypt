# Design: presentation-pass

## Principle

The shell owns the system; the themes own the character. Nothing in `skeleton/ui-shell` learns
that an app called "the Debt Collector" exists. A boss card is a card with `data-boss`, styled
by tokens the theme supplies — which is also what keeps the Skeleton Crew claim honest.

## 1. Tokens (R3)

`skeleton/ui-shell/src/theme/ThemeProvider.tsx` already writes colour variables. It gains two
scales, written once on the root:

```
--space-1: 4px   --space-2: 8px   --space-3: 12px
--space-4: 16px  --space-5: 24px  --space-6: 40px
--text-sm --text-base --text-lg --text-xl --text-2xl   (derived from font.sizeBase)
--radius: 6px        --border: 1px solid var(--c-panel-edge)
--elevation: 0 1px 2px rgb(0 0 0 / 0.25), 0 8px 24px rgb(0 0 0 / 0.18)
```

`ThemeColours` gains `panelEdge`. It is **not** added to `REQUIRED_PAIRS`: it is a border, never
a text/background pair, so holding it to 4.5:1 would be meaningless. The existing nine pairs are
untouched, and both themes keep their current palettes, so `test/theme.test.ts` keeps passing.

Components stop using hard-coded px and consume the scale instead.

## 2. Numbers and labels (R1)

A new `skeleton/ui-shell/src/format.ts`, exported from the shell so both apps share it:

| Function | In | Out |
|---|---|---|
| `figure(n)` | `450.378919` | `450.4` |
| `whole(n)` | `38.0` | `38` |
| `severityBand(s)` | `0.766365` | `"severe"` (`0.85+` critical, `0.6+` severe, `0.35+` moderate, else `slight`) |
| `shortSha(id)` | `049ae8e3…bd126` | `049ae8e` |

Analyzer labels are **app-owned data**, not shell logic, because the shell must not know the
analyzer set. `debt-collector/ui/src/labels.ts`:

```
churn      -> "Changed constantly"
staleness  -> "Untouched for years"
todo_age   -> "Promises never kept"
```

Coverage note becomes one sentence: *"Showing the three hundred worst debts of four hundred and
ninety-five found."* — built from the numbers already in `ledger.coverage`, with no new field.

## 3. Framing and empty state (R2)

Each app renders a `<p class="tagline">` under its `<h1>`:

- Medium — *"Interview a codebase nobody understands any more. Every answer is checked against
  the code before it reaches you."*
- Debt Collector — *"Your technical debt, itemised, with interest. The worst of it fights back."*

The Medium's empty state renders three buttons reading question text from
`medium/eval/questions.toml` ids `churn-1`, `stale-1`, `todo-1`. The file is read at build time
by `vite.config.ts` and injected as `__SUGGESTED_QUESTIONS__`, exactly as `__DEFAULT_REF__`
already is — one source of truth, and a test asserts the baked values still match the file.

## 4. Boss cards (R4)

`LedgerRow` becomes a card:

```
┌─────────────────────────────────────────────┐
│ ⚠ BOSS            setuptools/discovery.py   │  <- boss badge, monospace path
│ Changed constantly · severe                 │  <- human label · severity band
│ ████████████░░░░░░░░░░░░  38 lines          │  <- share of outstanding
│ 58 commits · 9 authors          [ Settle ]  │
└─────────────────────────────────────────────┘
```

- Boss distinction is a badge **plus** a heavier border **plus** a larger card — three signals,
  so it does not rely on colour (R4.2).
- The bar is `line.principal / ledger.totals.principal`, which both already exist.
- Settling: the bar transitions to `0` over 400ms, the card gains `data-settled`, and a `SETTLED`
  stamp appears. Under `prefers-reduced-motion` the transition duration is `0ms`, so the end
  state is identical and no test needs to special-case it.
- Escalation becomes a banner above the ledger with four named states (`notice`, `demand`,
  `final`, `seizure`), each with its own treatment.

## 5. The séance (R5)

- `ChatPanel` gains speaker rows: the question right-aligned and muted, the answer full width.
- A banishment becomes a bordered block, the claim struck through, the reason code as a badge
  (`FILE NOT FOUND`) with the message beneath — the most prominent element in the turn.
- Citations become chips: monospace, bordered, `file:line-line`.
- The possessed file gets a leading `▸` marker and a left border, so it is not colour-only.

## 6. What this does not touch

`skeleton/verify/`, `skeleton/ingest/`, `skeleton/signals/`, `skeleton/mcp/`, `skeleton/api/`,
`medium/*.py`, `debt-collector/*.py`, every persona TOML, and every API payload. The import
contracts and the coverage gate therefore cannot move, and `scripts/gen-ts-types.sh --check`
cannot drift, because no schema changes.
