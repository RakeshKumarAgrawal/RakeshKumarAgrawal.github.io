import { normalizeAuthor, normalizeTitle } from "./normalizer";
import type { ResearchRecord } from "./types";

export function deduplicateRecords(records: ResearchRecord[]): ResearchRecord[] {
  const result: ResearchRecord[] = [];
  for (const candidate of records) {
    const doiMatch = candidate.doi
      ? result.find((existing) => existing.doi === candidate.doi)
      : undefined;
    if (doiMatch) {
      doiMatch.sourceIdentifiers = { ...doiMatch.sourceIdentifiers, ...candidate.sourceIdentifiers };
      doiMatch.relatedIdentifiers = [...new Set([...doiMatch.relatedIdentifiers, ...candidate.relatedIdentifiers])];
      continue;
    }
    if (!candidate.doi && candidate.title) {
      const title = normalizeTitle(candidate.title);
      const titleMatch = result.find((existing) =>
        existing.title &&
        normalizeTitle(existing.title) === title &&
        (!candidate.publicationYear || !existing.publicationYear || candidate.publicationYear === existing.publicationYear),
      );
      if (titleMatch) {
        titleMatch.sourceIdentifiers = { ...titleMatch.sourceIdentifiers, ...candidate.sourceIdentifiers };
        continue;
      }
    }
    result.push(candidate);
  }
  return result;
}

export function titleAndAuthorFallbackMatch(
  record: ResearchRecord,
  candidate: ResearchRecord,
): boolean {
  if (!record.title || !candidate.title) return false;
  if (normalizeTitle(record.title) !== normalizeTitle(candidate.title)) return false;
  if (record.publicationYear && candidate.publicationYear && record.publicationYear !== candidate.publicationYear) return false;
  if (record.authors.length === 0 || candidate.authors.length === 0) return false;
  const recordAuthors = new Set(record.authors.map(normalizeAuthor));
  return candidate.authors.some((author) => recordAuthors.has(normalizeAuthor(author)));
}
