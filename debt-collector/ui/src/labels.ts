/** App-owned analyzer labels. The shell does not know the analyzer set. */
export const ANALYZER_LABELS: Record<string, string> = {
  churn: "Changed constantly",
  staleness: "Untouched for years",
  todo_age: "Promises never kept",
};

export function analyzerLabel(analyzer: string): string {
  return ANALYZER_LABELS[analyzer] ?? analyzer;
}
