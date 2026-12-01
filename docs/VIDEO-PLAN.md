# Video plan

Hard constraints from the Official Rules: **under 3:00**, shows the project working on the
device it was built for, uploaded to **YouTube and set to public**, no copyrighted music, in
English. Submission closes **2026-12-04 14:00 PT**.

Budget: **2:32 of content**, leaving 28s under the three-minute rule. The script is **275
words**, pacing at 103 words per minute overall with every shot between 90 and 120. The
earlier cut ran to 2:48 and carried real dead air in the Debt Collector shots; a denser 2:32
is the better video, and judges are not required to watch past three minutes anyway. Do not improvise past it; every second spent explaining is a second not
spent showing. Each shot's own pacing is checked, so if you cut words, cut time with them.

---

## The one thing that must land

Not "a spooky chatbot". This:

> The ghost is not trusted. Every claim it makes is checked against the real snapshot
> before you ever see it, and the ones that fail are shown to you being struck down.

Everything else — the themes, the interest calculation, the boss fights — is dressing on
that. Lead with it and close on it.

## The staged banishment

The banishment is the signature moment and **no live run has ever produced one.** Across
ten recorded runs and 46 judged claims, the model fabricated nothing: 87.0% verified, 13.0%
self-declared guesses, **zero banishments**. Waiting for one on camera is not a plan.

So stage it deliberately, and say so out loud. Feed the real verifier a citation that
cannot resolve. Verified working against the pinned setuptools snapshot with **no API key
of any kind**:

```
attempts: ['banished', 'accepted']
banishment: file_not_found — "File not found: setuptools/midnight.py"
claims:     ['Discovery is where the layout is decided.']
```

That is the full arc in one turn: it lied, the verifier caught it, it was told why, and the
retry was grounded. `tests/api/test_ask.py::test_banished_then_answered` is the same path
under test, so it is a property of the system, not a stunt.

**This is built.** `demo/banishment.py` serves the Medium on :8000 with a scripted ghost
instead of a provider:

```bash
uv run python -m demo.banishment
```

It clones the pinned patient (about 20s), then prints the UI URL with the ref already in
it. Open that, ask anything, and every turn is banished once and then answered. Confirmed
on screen: the fabricated claim struck through, a bold `BANISHED`, the reason
`File not found: setuptools/midnight.py`, the grounded claim with
`[setuptools/discovery.py:1-20]`, the snapshot ID and `Licence: MIT` beneath — and the file
tree auto-expanding to possess `discovery.py`.

It is keyed on the request rather than a call counter, because `FakeLLMClient` replays a
fixed list and raises once exhausted, which would kill a UI session after one turn.
`tests/demo/test_banishment.py` pins its retry markers to the real
`generator.render_feedback`; without that, a reworded prompt would make the harness
fabricate forever, declining every turn with no error and no banishment to film.

**Say this on camera:** "I'm feeding it a citation that doesn't exist on purpose." Framing
it as a deliberate probe of the guard is stronger than implying the model misbehaved, and
it is the truth.

## What the camera sees

**Two browser tabs. That is the whole video.** No markdown, no terminal, no file explorer.

The earlier cut gave 64 of 168 seconds to `.md` files and a `git log`. That served
Technological Implementation — which judges score from the repo and the Kiro write-up, not
from the video — and starved Presentation, which is its own 20%. Kiro now gets one shot of
about fifteen seconds, showing a spec beside the thing it built, and the rest is product.

| | Shots | Time | What |
|---|---|---|---|
| **Medium tab** | 1, 2, 3, 4, 7 | ~1:30 | The séance |
| **Collector tab** | 5, 6 | ~0:50 | The ledger |
| **Editor** | 7 only, as a split | ~0:15 | One spec, beside the app it produced |

## Shot list

Tone: a séance held over a dying codebase, by someone who does not trust the dead. Dry, not
camp. The engineering carries the jokes, never the reverse.

| # | Time | On screen | Narration |
|---|---|---|---|
| 1 | 0:00–0:16 | **Medium**, empty state. Hover the three suggested questions, click one, submit. | Every team has one: the system nobody understands any more, that nobody dares touch. Ask a language model about it and it answers beautifully, and invents files that were never written. |
| 2 | 0:16–0:46 | **Medium.** The answer lands. Hold. Zoom the banishment card. | The Crypt holds a séance over your repository. Every claim the ghost makes drags a citation behind it — file, lines, quote — checked against the code before it reaches your screen. I have just fed it a file that does not exist. It is struck down, with the reason, and the retry is grounded. We call that a banishment. |
| 3 | 0:46–1:08 | **Medium.** Ask a second question. Let the tree possess the cited file. | It cannot invent a number either. Commit counts, decay, severity — computed in cold code and handed to the dead, who may quote them but never conjure them. Watch it possess each file as it cites it. |
| 4 | 1:08–1:18 | **Medium.** Click Resurrect; the plan appears. | Interview it long enough and it writes you a plan to bring the system back. Every step cited. |
| 5 | 1:18–1:36 | **Collector.** The escalation banner, then scroll to a boss card. | Second app, same skeleton. The Debt Collector reads your technical debt as a ledger, with interest. Three hundred debts ranked out of four hundred and ninety-five found. The worst of them fight back. |
| 6 | 1:36–1:50 | **Collector.** Click Settle on the top debt. Let the bar drain and the stamp land. | Settle one and the interest stops. And it needs no key and no model: the arithmetic of decay is entirely ours. |
| 7 | 1:50–2:12 | **Split**: a spec file left, the running app right. Then both tabs side by side. | All of it raised with Kiro, spec first. Seven specs — requirements, design, tasks — and a hundred and four commits that each name the task they close. Two apps, one skeleton, and a test suite that screams if either reaches into the bones. |
| 8 | 2:12–2:32 | **Medium.** Back to the banishment, held. | I measured the haunting. Forty-six claims, eighty-seven per cent verified. One metric failed outright: the ghost never lied often enough to get banished. I left the failure in the report rather than teach it to lie. |

## The script, to read aloud

> Every team has one: the system nobody understands any more, that nobody dares touch. Ask a
> language model about it and it answers beautifully, and invents files that were never
> written.
>
> The Crypt holds a séance over your repository. Every claim the ghost makes drags a citation
> behind it — file, lines, quote — checked against the code before it reaches your screen.
> **I have just fed it a file that does not exist.** It is struck down, with the reason, and
> the retry is grounded. We call that a banishment.
>
> It cannot invent a number either. Commit counts, decay, severity — computed in cold code and
> handed to the dead, who may quote them but never conjure them. Watch it possess each file as
> it cites it.
>
> Interview it long enough and it writes you a plan to bring the system back. Every step cited.
>
> Second app, same skeleton. The Debt Collector reads your technical debt as a ledger, with
> interest. Three hundred debts ranked out of four hundred and ninety-five found. The worst of
> them fight back.
>
> Settle one and the interest stops. And it needs no key and no model: the arithmetic of decay
> is entirely ours.
>
> All of it raised with Kiro, spec first. Seven specs — requirements, design, tasks — and a
> hundred and four commits that each name the task they close. Two apps, one skeleton, and a
> test suite that screams if either reaches into the bones.
>
> I measured the haunting. Forty-six claims, eighty-seven per cent verified. One metric failed
> outright: the ghost never lied often enough to get banished. I left the failure in the report
> rather than teach it to lie.

**The bolded line is the disclosure and must be audible.** Put `scripted reply · live verifier`
on screen during shot 2 as well.

Shot 6 is the one people will remember after the banishment: the bar drains, the card stamps
`SETTLED`, and **Outstanding drops from 450.4 to 428.1 on screen**. Do not cut away before the
number changes — that single moment is what makes it read as a game rather than a report.

## Bringing it up

Every command, with the output each one actually prints, is in
[DEMO-RUNBOOK.md](DEMO-RUNBOOK.md) — including the pre-record checks that are easy to
forget, chiefly turning reduced motion OFF, without which the possession sweep does not
animate at all.

Have all four terminals up and warm **before** you hit record. `demo.banishment` re-clones
setuptools on every start, so bring it up once and leave it.

## Fallbacks

| If | Then |
|---|---|
| Quota is alive | Record shots 3 and 4 live. Do the interview once off-camera first so you know the answers resolve; a 429 mid-take costs you a retake. |
| Quota is dead | Shots 3 and 4 run on the scripted harness, same as shot 2. Say "scripted reply, real verifier" once, on camera. Do not hide it — a judge who spots it unannounced discounts everything else. |
| Short on time | Cut shot 4 (the plan panel, 8s) and tighten shot 5 to 20s. Never cut shot 2 or shot 6: one is the thesis, the other is the category. |
| A take runs long | Shot 6's narration compresses to "Seven specs, a commit per task, hooks, steering, MCP." Saves 12s. |

## Recording notes

- Record at 1920×1080 or higher and **zoom the editor and terminal fonts before you start.**
  Reason codes and cited line numbers are the whole point and they are small.
- The seance theme emits `send` 330 Hz, `receive` 247 Hz and `banish` 110 Hz sawtooth for
  300 ms. Keep the system audio in the capture — the banish tone does real work and costs
  you nothing in licensing. No music track at all is safer than any music track.
- The possession sweep steps every 1200 ms and stops on the last cited file, so give shot 3
  at least four seconds of stillness after the answer lands or the sweep gets clipped.
- Reduced-motion is respected: the sweep does not animate. If your OS has it on, the best
  visual in the project silently disappears. Check it before recording.
- Shot 1 and shot 8 are the same frame. Returning to it is what makes a 3-minute video feel
  finished rather than merely stopped.

## Checklist before upload

- [ ] Runtime under 3:00.
- [ ] Both apps appear, and the shared skeleton is named as the point.
- [ ] A real banishment is on screen, with its reason legible.
- [ ] Any scripted reply is disclosed out loud.
- [ ] No third-party logos, trademarks or music.
- [ ] Uploaded to YouTube, **public** — not unlisted.
- [ ] URL pasted into the Devpost form, and the form **submitted**, not saved as a draft.
