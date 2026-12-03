import type { ResearchRecord } from "./types";

export function withRetrievalTimestamp(record: ResearchRecord, timestamp = new Date().toISOString()) {
  record.provenance.retrievalTimestamp = timestamp;
  record.provenance.normalizationTimestamp = timestamp;
  record.lastVerifiedAt = timestamp;
  return record;
}
