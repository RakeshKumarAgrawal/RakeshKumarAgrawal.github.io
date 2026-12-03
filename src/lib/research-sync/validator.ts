import type { ResearchSyncConfig } from "./config";
import { normalizeAuthor } from "./normalizer";
import type { ResearchRecord } from "./types";

export function validateRecord(record: ResearchRecord, config: ResearchSyncConfig): ResearchRecord {
  const conflicts: string[] = [];
  if (!record.title) conflicts.push("Missing title");
  if (record.authors.length === 0) conflicts.push("Missing or unknown authors");
  if (!record.doi) conflicts.push("Missing DOI");
  if (!record.publicationDate && !record.publicationYear) conflicts.push("Missing publication date");
  if (record.authors.length > 0) {
    const known = config.knownNameVariants.map(normalizeAuthor);
    const hasConfiguredAuthor = record.authors.some((author) => {
      const normalized = normalizeAuthor(author);
      const parts = normalized.split(" ").filter(Boolean);
      return known.some((name) => {
        const nameParts = name.split(" ").filter(Boolean);
        const first = nameParts[0];
        const last = nameParts[nameParts.length - 1];
        const normalizedParts = new Set(parts);
        const knownMatches = nameParts.filter((part) => normalizedParts.has(part)).length;
        return normalized.includes(name)
          || name.includes(normalized)
          || (knownMatches >= 2 && parts.includes(last))
          || (parts.includes(first) && parts.includes(last));
      });
    });
    if (!hasConfiguredAuthor) conflicts.push("Author identity could not be confirmed");
  }
  const validationResult = conflicts.some((item) => item === "Missing title") ? "rejected"
    : conflicts.length > 0 ? "needs_manual_review" : "valid";
  record.verificationStatus = validationResult === "valid" ? "verified"
    : validationResult === "rejected" ? "rejected" : "needs_manual_review";
  record.provenance.validationResult = validationResult;
  record.provenance.conflicts = conflicts;
  return record;
}
