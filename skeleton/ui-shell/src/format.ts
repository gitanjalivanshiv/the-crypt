/** Display helpers. Presentation only: the underlying numbers still come from the signals layer. */

/** At most one decimal place, trailing zero dropped: 450.378919 -> "450.4", 38.0 -> "38". */
export function figure(n: number): string {
  if (!Number.isFinite(n)) return String(n);
  const s = n.toFixed(1);
  const out = s.endsWith(".0") ? s.slice(0, -2) : s;
  return out === "-0" ? "0" : out;
}

/** A whole number: 38.0 -> "38". */
export function whole(n: number): string {
  if (!Number.isFinite(n)) return String(n);
  const out = String(Math.round(n));
  return out === "-0" ? "0" : out;
}

export type SeverityBand = "critical" | "severe" | "moderate" | "slight";

export function severityBand(s: number): SeverityBand {
  if (s >= 0.85) return "critical";
  if (s >= 0.6) return "severe";
  if (s >= 0.35) return "moderate";
  return "slight";
}

/** First 7 characters of a snapshot id. */
export function shortSha(id: string): string {
  return id.slice(0, 7);
}
