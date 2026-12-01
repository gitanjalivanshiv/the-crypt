import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChatPanel,
  CrtFrame,
  Meter,
  SoundProvider,
  ThemeProvider,
  figure,
  severityBand,
  shortSha,
  useSound,
} from "@kiroween/ui-shell";
import { getLedger, getSnapshot, postNotice } from "./api";
import type { Ledger, LedgerLine, Level } from "./api";
import { PlanPanel } from "./PlanPanel";
import { analyzerLabel } from "./labels";
import { initialState, meterValue, outstanding, reducer, submitNotice } from "./state";
import type { CollectorAction, CollectorState } from "./state";
import { ledger as ledgerTheme } from "./theme/ledger";
import { useDrain } from "./useDrain";
// The shell's component styles, which read the theme's CSS variables. Without this the
// whole app renders as unstyled HTML: ThemeProvider sets the variables but nothing
// consumes them. medium/ui loads it in main.tsx; this package has no main.tsx.
import "@kiroween/ui-shell/dist/style.css";
import "./boss.css";

// Units of the figures the ledger shows (mirrors FIGURES and METRIC_UNITS in interest.py).
const PRINCIPAL_UNIT = "lines";
const INTEREST_UNIT = "lines per year";
const METRIC_UNITS: Record<string, string> = {
  commit_count: "commits",
  author_count: "distinct authors",
  days_since_modified: "days",
  age_days: "days",
  todo_count_in_file: "markers in the file",
};

/**
 * Reads the snapshot from the URL query: `?snapshot=<snapshot id>`, falling back to the
 * pinned demo snapshot baked in at build time, so a bare URL serves a real ledger instead
 * of requesting an empty ref. `||` rather than `??` so `?snapshot=` also falls back.
 */
function snapshotFromUrl(): string {
  return new URLSearchParams(window.location.search).get("snapshot") || __DEFAULT_REF__;
}

function range(l: LedgerLine): string {
  return `${l.file}:${l.line_start}-${l.line_end}`;
}

function LedgerRow({
  line,
  settled,
  total,
  onSettle,
}: {
  line: LedgerLine;
  settled: boolean;
  total: number;
  onSettle: () => void;
}) {
  // Share of the outstanding principal; a settled debt drains to nothing.
  const share = total > 0 ? line.principal / total : 0;
  const width = settled ? 0 : share * 100;
  return (
    <li
      className="debt-card"
      data-boss={line.boss ? "true" : undefined}
      data-settled={settled ? "true" : undefined}
    >
      <div className="debt-head">
        {line.boss && <span className="boss-label">Largest debt</span>}
        {settled && <span className="settled-stamp">SETTLED</span>}
      </div>
      <p>
        <strong>#{line.rank}</strong> <code>{range(line)}</code> <small>{analyzerLabel(line.analyzer)}</small>
      </p>
      <p>
        Severity: {severityBand(line.severity)}. Principal {figure(line.principal)} {PRINCIPAL_UNIT}.
        Interest {figure(line.interest)} {INTEREST_UNIT}.
      </p>
      <div
        className="share-bar"
        role="img"
        aria-label={`${figure(share * 100)}% of the outstanding principal`}
      >
        <div className="share-fill" data-testid="share-fill" style={{ width: `${width}%` }} />
      </div>
      <ul className="metrics" aria-label={`Metrics for ${range(line)}`}>
        {Object.entries(line.metrics).map(([key, value]) => (
          <li key={key}>
            {figure(value)} {METRIC_UNITS[key] ?? key}
          </li>
        ))}
      </ul>
      <button type="button" disabled={settled} onClick={onSettle} aria-label={`Mark settled: ${range(line)}`}>
        {settled ? "Settled" : "Mark settled"}
      </button>
    </li>
  );
}

function EscalationBanner({ level }: { level: Level }) {
  return (
    <div className="escalation-banner" data-testid="escalation" data-level={level}>
      <span className="escalation-title">Escalation level: </span>
      <strong className="escalation-name">{level}</strong>
    </div>
  );
}

// Mounted only once the ledger exists, so the first render starts on the target.
function DrainReadout({ target }: { target: number }) {
  return <span data-testid="readout">{figure(useDrain(target))}</span>;
}

function CoverageNote({ ledger }: { ledger: Ledger }) {
  if (!ledger.truncated) return null;
  const shown = ledger.coverage.reduce((a, c) => a + c.returned, 0);
  const found = ledger.coverage.reduce((a, c) => a + c.matching, 0);
  return (
    <p data-testid="coverage-note">
      Showing the {shown} worst debts of {found} found.
    </p>
  );
}

export function App({ snapshotRef }: { snapshotRef?: string }) {
  return (
    <ThemeProvider theme={ledgerTheme}>
      <SoundProvider sounds={ledgerTheme.sounds}>
        <CrtFrame>
          <Screen snapshotRef={snapshotRef} />
        </CrtFrame>
      </SoundProvider>
    </ThemeProvider>
  );
}

function Screen({ snapshotRef }: { snapshotRef?: string }) {
  const { play } = useSound();
  const ref = snapshotRef ?? snapshotFromUrl();
  const [ledger, setLedger] = useState<Ledger | null>(null);
  const [licence, setLicence] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [state, setState] = useState<CollectorState>(initialState);
  const stateRef = useRef<CollectorState>(initialState);

  const dispatch = useCallback((action: CollectorAction) => {
    stateRef.current = reducer(stateRef.current, action);
    setState(stateRef.current);
  }, []);

  useEffect(() => {
    let live = true;
    getLedger(ref)
      .then((l) => live && setLedger(l))
      .catch((e: { code?: string; message?: string }) =>
        live && setLoadError(`${e.code ?? "unknown_error"}: ${e.message ?? "Unknown error"}`),
      );
    getSnapshot(ref)
      .then((s) => live && setLicence(s.meta.licence))
      .catch(() => undefined); // the licence is a footer detail; the ledger does not need it
    return () => {
      live = false;
    };
  }, [ref]);

  // The shell emits no sound by itself; name the events here.
  const lastNotice = useRef<CollectorState["notice"]>(null);
  useEffect(() => {
    if (!state.notice || state.notice === lastNotice.current) return;
    lastNotice.current = state.notice;
    play("notice");
    for (let i = 0; i < state.notice.banishments.length; i++) play("banish");
  }, [state.notice, play]);

  const serve = () => {
    void submitNotice(() => stateRef.current, dispatch, () => postNotice(ref));
  };

  const errorText = state.error ? `${state.error.code}: ${state.error.message}` : loadError;

  return (
          <main>
            <h1>The Debt Collector</h1>
            <p className="tagline">
              Your technical debt, itemised, with interest. The worst of it fights back.
            </p>
            {ledger && (
              <p>
                Snapshot <code title={ledger.snapshot_id}>{shortSha(ledger.snapshot_id)}</code>
              </p>
            )}
            <div role="alert" aria-live="assertive" data-testid="error-region">
              {errorText}
            </div>
            {ledger ? (
              <>
                <EscalationBanner level={ledger.escalation} />
                <Meter
                  label="Outstanding interest"
                  value={meterValue(ledger, state.settled)}
                />
                <p>
                  Outstanding: <DrainReadout target={outstanding(ledger, state.settled)} /> of{" "}
                  {figure(ledger.totals.interest)} {INTEREST_UNIT}. Total principal{" "}
                  {figure(ledger.totals.principal)} {PRINCIPAL_UNIT}.
                </p>
                <CoverageNote ledger={ledger} />
                <button type="button" data-variant="primary" onClick={serve} disabled={state.pending} aria-busy={state.pending}>
                  {state.pending ? "Serving notice…" : "Serve notice"}
                </button>
                {/* Directly under the button that produces it. At the end of <main> it
                    landed below all 300 ledger rows, so serving a notice looked like it
                    had done nothing unless you scrolled to the bottom of the page. */}
                {state.notice && <ChatPanel result={state.notice} licence={licence} />}
                <PlanPanel snapshotRef={ref} />
                <ol aria-label="Ledger">
                  {ledger.lines.map((line) => (
                    <LedgerRow
                      key={line.finding_id}
                      line={line}
                      settled={state.settled.has(line.finding_id)}
                      total={ledger.totals.principal}
                      onSettle={() => {
                        dispatch({ type: "settle", id: line.finding_id });
                        play("settle");
                      }}
                    />
                  ))}
                </ol>
              </>
            ) : (
              !loadError && <p>Loading ledger…</p>
            )}
          </main>
  );
}
