import type { ResearchSyncConfig } from "./config";
import { compareMetadata } from "./diff";
import { deduplicateRecords, titleAndAuthorFallbackMatch } from "./deduplicator";
import { normalizeDoi, normalizeTitle } from "./normalizer";
import { validateRecord } from "./validator";
import type { Candidate, Connector, ExistingResearchRecord, SourceStatus } from "./types";

export function reconcileCandidate(
  record: ReturnType<typeof validateRecord>,
  existingRecords: ExistingResearchRecord[],
): Candidate {
  let existing: ExistingResearchRecord | undefined;
  if (record.doi) {
    existing = existingRecords.find((item) => normalizeDoi(item.doi) === record.doi);
  }
  if (!existing && record.title) {
    existing = existingRecords.find((item) =>
      normalizeTitle(item.title) === normalizeTitle(record.title) &&
      titleAndAuthorFallbackMatch(record, {
        ...record,
        title: item.title,
        authors: item.authors,
        publicationYear: item.publicationDate ? Number(item.publicationDate.slice(0, 4)) : null,
      }),
    );
  }
  if (record.verificationStatus === "rejected") {
    return { status: "rejected", record, existingId: existing?.id ?? null, conflicts: ["Rejected by validation"], proposedChanges: [] };
  }
  if (!record.doi) {
    return { status: "needs_manual_review", record, existingId: existing?.id ?? null, conflicts: ["Missing DOI"], proposedChanges: [] };
  }
  if (!existing) {
    return {
      status: record.verificationStatus === "needs_manual_review" ? "needs_manual_review" : "new_candidate",
      record,
      existingId: null,
      conflicts: record.provenance.conflicts,
      proposedChanges: [],
    };
  }
  const comparison = compareMetadata(existing, record);
  if (comparison.conflicts.length > 0) {
    return { status: "conflict", record, existingId: existing.id, conflicts: comparison.conflicts, proposedChanges: comparison.fields };
  }
  return {
    status: comparison.fields.length > 0 ? "metadata_update_candidate" : "existing_match",
    record,
    existingId: existing.id,
    conflicts: [],
    proposedChanges: comparison.fields,
  };
}

export async function runSync(
  connectors: Connector[],
  existingRecords: ExistingResearchRecord[],
  config: ResearchSyncConfig,
) {
  const sourceStatuses: SourceStatus[] = [];
  const allRecords = [];
  for (const connector of connectors) {
    try {
      const result = await connector.retrieve();
      const validated = deduplicateRecords(result.records.map((record) => validateRecord(record, config)));
      allRecords.push(...validated);
      sourceStatuses.push({
        source: connector.source,
        status: result.warnings.length ? "partial" : "success",
        recordsDiscovered: result.records.length,
        recordsNormalized: validated.length,
        warnings: result.warnings,
        errors: [],
      });
    } catch (error) {
      sourceStatuses.push({
        source: connector.source,
        status: "error",
        recordsDiscovered: 0,
        recordsNormalized: 0,
        warnings: [],
        errors: [error instanceof Error ? error.message : String(error)],
      });
    }
  }
  const deduplicated = deduplicateRecords(allRecords);
  const candidates = deduplicated.map((record) => reconcileCandidate(record, existingRecords));
  return { candidates, sourceStatuses };
}
