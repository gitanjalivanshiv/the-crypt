# Design: presentation-amendment

## Controls (R1)

A new `skeleton/ui-shell/src/components/controls.css`, imported by the shell's entry alongside
the existing component styles, so both apps inherit it with no app-side change.

```css
button {
  font: inherit;
  padding: var(--space-2) var(--space-4);
  border: var(--border);
  border-radius: var(--radius);
  background: var(--c-panel);
  color: var(--c-text);
  cursor: pointer;
}
button:hover:not(:disabled)  { background: var(--c-panel-hover); }
button:focus-visible         { outline: 2px solid var(--c-accent); outline-offset: 2px; }
button:active:not(:disabled) { transform: translateY(1px); }
button:disabled              { opacity: 0.55; cursor: not-allowed; text-decoration: line-through; }
button[data-variant="primary"] { background: var(--c-accent); color: var(--c-bg); font-weight: 700; }
input[type="text"] { /* same surface, border, radius, padding, font */ }
```

`--c-panel-hover` is derived in `ThemeProvider` with `color-mix`, so no theme gains a hand-picked
colour and the contrast tests cannot move. Disabled uses opacity **and** a strikethrough, so it
is not colour-only (R1.2). Primary is weight plus fill, not hue alone (R1.3).

`data-variant="primary"` goes on "Serve notice" and the Medium's submit. Everything else inherits
the default, so the cards' "Mark settled" stays secondary.

Suggestions get `display: flex; flex-wrap: wrap; gap: var(--space-2)` with
`text-align: left`, so they sit as a row of chips rather than three full-width slabs.

## The sha (R2)

`ChatPanel.tsx:57` becomes:

```tsx
<span title={result.snapshot_id}>Snapshot {shortSha(result.snapshot_id)}</span>
```

`shortSha` is already exported from the shell's index by task pp-1.

## Metrics (R3)

`debt-collector/ui/src/App.tsx:92` renders `{figure(value)} {METRIC_UNITS[key] ?? key}` and drops
`metricLabel(key)`, giving "58 commits" and "9 distinct authors". `metricLabel` stays exported if
anything else uses it; if nothing does, it goes. The `<ul>` gets `list-style: none` and the
metrics sit in a flex row separated by a middot.
