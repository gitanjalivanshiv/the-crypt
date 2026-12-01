import type { AnswerResult, Citation } from "../types";
import { shortSha } from "../format";
import styles from "./ChatPanel.module.css";

export interface ChatPanelProps {
  result: AnswerResult;
  licence?: string | null;
  /** The question being answered, shown as the muted, right-aligned speaker row. */
  question?: string;
}

const cite = (c: Citation): string =>
  `${c.file}:${c.line_start}${c.line_end !== c.line_start ? `-${c.line_end}` : ""}`;

/** Claim text is rendered only from result.claims (verified) and, struck through, result.banishments. */
export function ChatPanel({ result, licence, question }: ChatPanelProps) {
  const declined = result.status === "declined";
  return (
    <section className={styles.panel} role="log" aria-live="polite" aria-label="Persona message">
      {question !== undefined && (
        <p className={styles.question} data-speaker="question">
          <span className={styles.speaker}>You:</span> {question}
        </p>
      )}
      {!declined &&
        result.claims.map((claim, i) => (
          <p key={`claim-${i}`} className={`${styles.claim} ${styles.answer}`} data-kind={claim.kind}>
            {claim.kind === "guess" && <span className={styles.guess}>guess</span>}{" "}
            {claim.text}
            {claim.citations.length > 0 && (
              <span className={styles.citations}>
                {" "}
                {claim.citations.map((c, j) => (
                  <cite key={j} className={styles.cite} data-chip="citation" tabIndex={0}>
                    [{cite(c)}]
                  </cite>
                ))}
              </span>
            )}
          </p>
        ))}
      {result.banishments.map((b, i) => (
        <div key={`ban-${i}`} className={styles.banishment} data-testid="banishment">
          <span className={styles.banished}>BANISHED</span>{" "}
          <span className={styles.badge} data-reason={b.reason}>
            {b.reason.replace(/_/g, " ").toUpperCase()}
          </span>{" "}
          <del className={styles.struck}>{b.claim_text}</del>
          <p className={styles.reason}>{b.message}</p>
        </div>
      ))}
      {declined && result.decline_line && (
        <p className={styles.decline} data-testid="decline-line">
          {result.decline_line}
        </p>
      )}
      <footer className={styles.meta}>
        <span title={result.snapshot_id}>Snapshot {shortSha(result.snapshot_id)}</span>
        {licence ? <span> Licence: {licence}</span> : null}
      </footer>
    </section>
  );
}
