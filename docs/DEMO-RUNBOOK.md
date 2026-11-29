# Demo runbook

Exact steps to bring both apps up, check them, and record. Every command here has been run,
and the expected output is what it actually printed rather than what it ought to.

**Nothing in this runbook needs an API key.**

Paths are absolute so each command works whatever directory the terminal is in. Replace
`/Users/vanshiv/Kiroween` if the repo lives elsewhere.

---

## Once, on a fresh clone only

Both UIs consume the shell as `link:../../skeleton/ui-shell`, and it resolves to `dist/`,
which is not committed. Build it first or neither UI can resolve the module.

```bash
cd /Users/vanshiv/Kiroween/skeleton/ui-shell && pnpm install && pnpm build
```

```bash
cd /Users/vanshiv/Kiroween && uv sync
```

```bash
cd /Users/vanshiv/Kiroween/medium/ui && pnpm install
```

```bash
cd /Users/vanshiv/Kiroween/debt-collector/ui && pnpm install
```

---

## The four terminals, in this order

Terminal 1 builds the snapshot store that terminal 3 reads, so **wait for terminal 1 to
print `ready` before starting terminal 3.** Starting them together races the ingest.

### Terminal 1 — the Medium's API, scripted ghost, no key

```bash
cd /Users/vanshiv/Kiroween && uv run python -m demo.banishment
```

Prints `cloning https://github.com/pypa/setuptools.git at 049ae8e30835 (about 20s)...` —
**on every start**, so bring it up once and leave it. Then:

```
  ready. the ghost is scripted; the verifier is not.
  UI    http://127.0.0.1:5173/?ref=049ae8e3083514378aedb352a2017fbc306bd126
  API   http://127.0.0.1:8000/snapshots/049ae8e3083514378aedb352a2017fbc306bd126
```

### Terminal 2 — the Medium's UI

```bash
cd /Users/vanshiv/Kiroween/medium/ui && pnpm dev
```

Expect `Local: http://localhost:5173/`.

### Terminal 3 — the Debt Collector's API, no key

`CRYPT_STORE` points it at the store terminal 1 just built, so it does not clone setuptools
a second time.

```bash
cd /Users/vanshiv/Kiroween && CRYPT_STORE=demo/crypt-store uv run python -m debt-collector.main
```

First line is `collector starting without a model provider: environment variable
GEMINI_API_KEY is not set`. **That line is the demo, not a warning.** It then serves on
`http://127.0.0.1:8001`.

### Terminal 4 — the Debt Collector's UI

```bash
cd /Users/vanshiv/Kiroween/debt-collector/ui && pnpm dev
```

Vite takes the next free port, so with the Medium already on 5173 this prints
`Local: http://localhost:5174/`. **Read the port it prints** rather than assuming.

---

## Check it

Open **http://localhost:5173/** and **http://localhost:5174/**. No query strings — both
default to the pinned snapshot.

### 1. The Medium, bare URL

The séance: setuptools file tree on the left, "The Medium", an "Ask the spirit" box, a
"Resurrection plan" panel.

### 2. The banishment

Type any question, press Enter. Every turn gives the same shape:

- the verified claim, cited `[setuptools/discovery.py:1-20]`
- below it, bold **BANISHED**, with the fabricated claim struck through
- the reason: `File not found: setuptools/midnight.py`
- the snapshot id and `Licence: MIT` underneath

The tree expands and highlights `discovery.py` — that is the possession sweep. It steps
every 1.2s and stops on the last cited file.

### 3. The Debt Collector, bare URL

A ranked ledger: `Escalation level: final`, a coverage note reading `churn: 100 of 136
findings listed; staleness: 100 of 240; todo_age: 100 of 119`, and rows marked **LARGEST
DEBT** — the boss fights, three of them. Rank 1 is `setuptools/discovery.py:1-38`.

### 4. The notice declines, and that is the point

Press **Serve notice**. With no provider it answers `200` carrying the collector's own
line, *"The books are closed to that inquiry."* A missing model is a decline, never a crash
and never a guess.

### 5. Without a browser, if you want certainty

```bash
curl -s http://127.0.0.1:8001/collector/snapshots/049ae8e3083514378aedb352a2017fbc306bd126/ledger | head -c 200
```

---

## The one terminal that appears on camera

Shot 6 shows `git log` as Kiro evidence. Use a **fifth, clean terminal** — not one with a
server running in it.

```bash
cd /Users/vanshiv/Kiroween && git log --oneline | grep -E "^[0-9a-f]+ Task" | head -40
```

A wall of `Task md-6.5: Interview screen`, `Task dc-12: Boss fights`. There are 104, which
is the figure the narration gives, so a judge running the same command sees the number they
heard.

---

## Two things that look like faults and are not

- The collector logging `starting without a model provider`. That is the insurance property
  being demonstrated.
- The collector rendering cream and serif. The `ledger` theme is deliberately ink-on-paper,
  set against the Medium's phosphor. It is not an unstyled page.

## When something is actually wrong

| Symptom | Cause | Fix |
|---|---|---|
| `missing_ref: add ?ref=...` | UI bundle predates the default ref | Restart vite; rebuild the shell if that fails |
| `network: could not reach the API` (Medium) | Terminal 1 not running, or not on :8000 | Start terminal 1, wait for `ready` |
| `network_error` (Collector) | Terminal 3 not running | Start terminal 3 |
| `Cannot find module '@kiroween/ui-shell'` | Shell `dist/` missing | Run the one-time shell build above |
| `snapshot_not_found`, or an empty ledger | Store missing or mid-ingest | Wait for terminal 1's `ready`, then reload |
| `[Errno 48] address already in use` | A previous run still holds :8000 or :8001 | See **Restarting** below. Note the ingest still prints `ready` *before* the bind fails, so read to the last line |
| Vite prints 5175 or higher | An old dev server is still running | Use the printed port, or kill the stale one |
| Sweep does not animate | Reduced motion is on | See the checklist below |

## Restarting

The most likely snag on a second run. `demo.banishment` prints its `ready` banner *before*
binding the port, so a failed restart still looks successful until the last line — check
for `[Errno 48]` at the bottom before concluding it came up.

Stop whatever is holding the ports:

```bash
lsof -ti tcp:8000 -sTCP:LISTEN | xargs kill
```

```bash
lsof -ti tcp:8001 -sTCP:LISTEN | xargs kill
```

Then confirm all four are clear before starting over:

```bash
for p in 8000 8001 5173 5174; do printf "%s: " $p; lsof -nP -iTCP:$p -sTCP:LISTEN >/dev/null 2>&1 && echo BUSY || echo free; done
```

Use that loop rather than `lsof -ti ... && echo BUSY`, which reports free even when the
port is held.

## Before you hit record

- [ ] **Turn reduced motion OFF.** macOS: System Settings → Accessibility → Display →
      Reduce Motion. With it on, the possession sweep does not animate and the best visual
      in the project silently vanishes.
- [ ] **Zoom the browser and editor fonts.** Reason codes and cited line numbers are the
      whole point and they are small.
- [ ] **Keep system audio in the capture.** The séance theme plays `send` 330 Hz, `receive`
      247 Hz, `banish` 110 Hz sawtooth. Add no music — no track is safer than any track.
- [ ] Ask one question off-camera, so the first take is not the first run.
- [ ] Close any tab showing `missing_ref` or an old build.
- [ ] You are recording **two windows**, browser and editor. The four server terminals stay
      minimised and never appear. See [VIDEO-PLAN.md](VIDEO-PLAN.md).

## Afterwards

The store is gitignored but it is 58 MB, and snapshots are written read-only, so a plain
`rm -rf` fails on permissions:

```bash
chmod -R u+w /Users/vanshiv/Kiroween/demo/crypt-store && rm -rf /Users/vanshiv/Kiroween/demo/crypt-store
```
