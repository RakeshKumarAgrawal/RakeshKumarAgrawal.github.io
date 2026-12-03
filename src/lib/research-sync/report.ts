import type { Candidate, SourceStatus } from "./types";

export function buildCandidateArtifact(candidates: Candidate[], sourceStatuses: SourceStatus[]) {
  return {
    runTimestamp: new Date().toISOString(),
    publicationMode: "REVIEW",
    sourceStatus: sourceStatuses,
    counts: Object.fromEntries([
      "new_candidate",
      "existing_match",
      "metadata_update_candidate",
      "duplicate",
      "conflict",
      "needs_manual_review",
      "rejected",
    ].map((status) => [status, candidates.filter((candidate) => candidate.status === status).length])),
    candidates,
  };
}

export function buildMarkdownReport(candidates: Candidate[], sourceStatuses: SourceStatus[], runTimestamp = new Date().toISOString()) {
  const lines = [
    "# Research Profile Synchronization Report",
    "",
    `Run timestamp: ${runTimestamp}`,
    "Publication mode: **REVIEW**",
    "",
    "## Source status",
    "",
  ];
  for (const status of sourceStatuses) {
    lines.push(`- **${status.source}**: ${status.status}; discovered ${status.recordsDiscovered}, normalized ${status.recordsNormalized}`);
    for (const warning of status.warnings) lines.push(`  - Warning: ${warning}`);
    for (const error of status.errors) lines.push(`  - Error: ${error}`);
  }
  lines.push("", "## Candidates", "");
  for (const candidate of candidates) {
    lines.push(`- **${candidate.status}**: ${candidate.record.title ?? "Untitled"} (${candidate.record.doi ?? "no DOI"})`);
  }
  if (candidates.length === 0) lines.push("- No candidate records discovered.");
  lines.push("", "No records or metrics are published automatically. Approval is required.");
  return lines.join("\n");
}
