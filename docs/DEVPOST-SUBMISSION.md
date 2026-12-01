# Devpost submission — ready to paste

Every figure below was taken from the repository, not estimated. Deadline: **2026-12-04
14:00 PT**. A saved draft is not an entry.

---

## 1. Project name

```
The Crypt
```

## 2. Elevator pitch (one line, ~200 char limit)

```
A seance over your dead code. Two apps on one skeleton, where every claim a ghost makes is verified against the real repository before you see it - and the ones that fail are banished on screen.
```

## 3. Category

**Skeleton Crew.** (Two separate top-level app folders: `medium/` and `debt-collector/`.)

---

## 4. About the project

### Inspiration

Every team has one: the system nobody understands any more, that nobody dares touch. The
obvious move is to ask a language model about it — and that is exactly where it fails you. It
answers fluently, names files that were never written, and invents commit counts. For a
codebase nobody alive fully understands, a confident wrong answer is worse than no answer,
because you cannot tell the difference.

So we built the opposite: a system that lets a persona speak, and then refuses to let it lie.

### What it does

The Crypt holds a seance over a real git repository. It clones a pinned commit, parses it with
tree-sitter, runs pluggable analyzers over the code and its history, and lets a haunted persona
answer questions about it.

Every factual claim the persona makes must carry a citation — file, line range, and quote. The
citation is checked against the analysed snapshot **before the answer reaches the screen**. A
claim that fails is not quietly dropped; it is *banished*: struck down on screen with the reason
code that killed it. There are twelve such codes, from `file_not_found` to `unbacked_number`.

Numbers never come from the model. Commit counts, staleness, severity and interest are computed
in code and handed to the persona as facts it may quote but never calculate. A figure that is
not in the computed metrics is banished as `unbacked_number`.

Two apps sit on that one skeleton:

- **The Medium** — a conversational ghost of a legacy system. Interview it, and it answers from
  the code, possessing each file in the tree as it cites it. Keep going and it writes you a
  resurrection plan for modernising the system, every step cited.
- **The Debt Collector** — a collector who reads your technical debt as a ledger, with interest
  accruing per year. Debts are ranked, the worst are boss fights, and settling one drains its
  bar and drops the outstanding total. It serves escalating notices, and it needs no API key at
  all: with no model configured it still ingests, analyses and ranks, and only the prose
  declines.

A third persona needs one TOML config, one theme and a thin UI — and no change under
`skeleton/`. `tests/independence/` fails the build if either app reaches into the bones.

### How we built it

Spec-driven with Kiro, from the first line. **Nine specs**, each with requirements, design and
tasks; **146 of 148 tasks complete**; **106 commits that each name the task they close**, so the
git history is a readable record of the build rather than an archaeology problem.

The skeleton is Python 3.12 with FastAPI and pydantic v2; parsing is tree-sitter; the UIs are
React and TypeScript on a shared, themeable shell. The provider seam is a single Protocol with
one async method, which is why the same flow runs on two different model providers without the
skeleton knowing either exists.

### Challenges we ran into

**The harness found a bug that review never would have.** Our first live measurement reported a
66.7% declined share, which looked like the grounding rule failing. It was not. Instrumenting
the adapter showed `max_tokens=1024` truncating every multi-claim answer mid-citation. The run
was an artefact, we discarded it rather than tuning against it, and the fix became a tracked
skeleton change request. That is the argument for building the measurement harness before the
UI, not after.

**Then the metric we built failed, and we left it failed.** Across two runs on two different
providers — 46 judged claims — 87.0% were verified and 13.0% were self-declared guesses. Four of
our five metric bands passed comfortably. The fifth, "turns containing a banishment", breached
its floor: the model never fabricated anything, so nothing needed rejecting. We could have
reworded the persona until it lied often enough to satisfy the band. We did not. Making the
ghost worse so a number reads better is the exact failure the project exists to prevent, so the
breach is recorded in the write-up as an accepted result.

### Accomplishments we're proud of

- The verifier carries **100% line *and* branch coverage** across 244 tests, with `pragma: no
  cover` banned in that package. It is the load-bearing component, so it is the most tested one.
- **Seven import-linter contracts** are enforced in CI, including that `skeleton/` may not import
  either app, any model SDK, or any cloud SDK.
- The grounding held **across two different model providers** to within a percentage point,
  which says the property belongs to the system rather than to one model's good behaviour.
- The whole build ran on **command hooks rather than agent hooks**, which is why it cost a
  fraction of the credits budgeted for it.
- **864 Python tests and 200 UI tests**, with ten CI jobs green on every push.

### What we learned

Measure the thing before you decorate it. Our harness existed before either UI did, which is the
only reason the truncation bug was ever found — and the only reason we could tell the difference
between "the ghost is well behaved" and "the ghost is being cut off mid-sentence".

And a band that encodes an assumption about model behaviour is not the same as a band that
encodes a property of your system. Ours did the former, and we would write it differently now.

### What's next

A third persona, to prove the skeleton claim in public rather than in a test. Caching verified
claims across turns so a long interview gets cheaper rather than more expensive. And more
analyzers — the signals layer is pluggable and currently carries three.

---

## 5. Built with

```
python, fastapi, pydantic, tree-sitter, uv, hypothesis, typescript, react, vite, vitest, pnpm, mcp, kiro
```

## 6. The Kiro write-up

Paste the contents of `docs/KIRO-USAGE.md`, or link it, and make sure it covers — it does —
Kiro surfaces used, spec-driven development versus vibe coding, steering strategy, hooks, MCP,
property-based testing, and credit discipline.

Lead with this, because it is the part most entrants will not have:

> Nine specs, 146 of 148 tasks, and 106 commits that each name the task they close. Five
> always-on steering files keep the grounding rule in every request, with a sixth loaded on
> demand. Every hook is a `command` hook, not an agent hook, which is a deliberate credit
> decision and is documented as one. Signals are exposed to Kiro over MCP.

## 7. Links

| Field | Value |
|---|---|
| GitHub | `https://github.com/gitanjalivanshiv/the-crypt` |
| Video | your YouTube URL — **confirm it is Public, not Unlisted** |
| Thumbnail | `demo/brand/thumbnail-devpost.png` |

## 8. Testing instructions (judge-visible field)

```
No API key is required to run either app.

  git clone https://github.com/gitanjalivanshiv/the-crypt
  cd the-crypt
  uv sync
  cd skeleton/ui-shell && pnpm install && pnpm build && cd ../..

Run this FIRST. It clones the pinned demo repository (about 20s) and builds the
snapshot both apps read, and it serves the Medium with a scripted ghost so
that no model key is needed:

  uv run python -m demo.banishment

It prints a URL with the snapshot ref in it. Then, in another terminal:

  cd medium/ui && pnpm install && pnpm dev

The Debt Collector reuses that same snapshot, and runs with no model
provider at all -- it logs "starting without a model provider", which is the
point rather than a warning:

  CRYPT_STORE=demo/crypt-store uv run python -m debt-collector.main
  cd debt-collector/ui && pnpm install && pnpm dev

Each UI prints its own URL. Started one at a time that is
http://localhost:5173; run both together and the second takes 5174. Open the
port it prints -- neither needs a query string.

Full steps, expected output and troubleshooting: docs/DEMO-RUNBOOK.md
```

## 9. Final checks before you press Submit

- [ ] Category is **Skeleton Crew**.
- [ ] Video is on YouTube and **Public** — not Unlisted.
- [ ] GitHub repo is **public**, and the licence shows in the About panel.
- [ ] `/.kiro` is at the repo root and not gitignored.
- [ ] Both app folders exist at the root: `medium/` and `debt-collector/`.
- [ ] Kiro write-up pasted or linked.
- [ ] Bonus prizes: tick **Social Blitz** only if you posted starting with `#KiroweenHackathon26`
      as the very first text, and **Blog** only if the post is already published.
- [ ] **Submitted, not saved as a draft.**
