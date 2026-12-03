import type { ExistingResearchRecord, ResearchRecord } from "./types";
import { normalizeDoi, normalizeTitle } from "./normalizer";

export function compareMetadata(existing: ExistingResearchRecord, record: ResearchRecord) {
  const fields: Array<{ field: string; existingValue: unknown; candidateValue: unknown }> = [];
  const conflicts: string[] = [];
  const comparable = [
    ["title", existing.title, record.title],
    ["authors", existing.authors, record.authors],
    ["publicationDate", existing.publicationDate, record.publicationDate],
    ["publicationType", existing.publicationType, record.publicationType],
  ] as const;
  for (const [field, existingValue, candidateValue] of comparable) {
    if (candidateValue == null || (Array.isArray(candidateValue) && candidateValue.length === 0)) continue;
    let differs = false;
    if (field === "title") {
      differs = normalizeTitle(String(existingValue)) !== normalizeTitle(String(candidateValue));
    } else if (field === "authors") {
      const existingAuthors = (existingValue as string[]).map((item) => item.toLowerCase()).sort();
      const candidateAuthors = (candidateValue as string[]).map((item) => item.toLowerCase()).sort();
      differs = existingAuthors.join("|") !== candidateAuthors.join("|");
    } else {
      differs = String(existingValue ?? "") !== String(candidateValue ?? "");
    }
    if (differs) {
      fields.push({ field, existingValue, candidateValue });
      conflicts.push(`Metadata conflict for ${field}`);
    }
  }
  if (existing.doi && record.doi && normalizeDoi(existing.doi) !== normalizeDoi(record.doi)) {
    conflicts.push("DOI conflict");
  }
  return { fields, conflicts };
}
