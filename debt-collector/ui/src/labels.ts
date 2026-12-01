/** App-owned analyzer labels. The shell does not know the analyzer set. */
export const ANALYZER_LABELS: Record<string, string> = {
  churn: "Changed constantly",
  staleness: "Untouched for years",
  todo_age: "Promises never kept",
};

export function analyzerLabel(analyzer: string): string {
  return ANALYZER_LABELS[analyzer] ?? analyzer;
}

/** Human labels for metric keys (units stay in App.tsx). */
export const METRIC_LABELS: Record<string, string> = {
  commit_count: "Commits",
  author_count: "Authors",
  days_since_modified: "Days since modified",
  age_days: "Age",
  todo_count_in_file: "Markers in file",
};

export function metricLabel(key: string): string {
  return METRIC_LABELS[key] ?? key;
}
