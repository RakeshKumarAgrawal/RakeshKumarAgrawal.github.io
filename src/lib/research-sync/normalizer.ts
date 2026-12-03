import type { ResearchRecord, SourceName } from "./types";

export function normalizeDoi(value: string | null | undefined): string | null {
  if (!value) return null;
  let doi = value.trim()
    .replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, "")
    .replace(/^doi:\s*/i, "");
  try {
    doi = decodeURIComponent(doi);
  } catch {
    // Keep the already-trimmed value if decoding fails.
  }
  doi = doi.trim().replace(/\s+/g, "").toLowerCase();
  return /^10\.\d{4,9}\/[-._;()/:a-z0-9]+$/i.test(doi) ? doi : null;
}

export function normalizeTitle(value: string | null | undefined): string {
  return (value ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function normalizeAuthor(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

export function validIsoDate(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const match = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2] ?? "1");
  const day = Number(match[3] ?? "1");
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) return null;
  return `${year.toString().padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function createBaseRecord(
  source: SourceName,
  sourceRecordId: string,
  sourceUrl: string | null,
  values: Partial<ResearchRecord>,
): ResearchRecord {
  const now = new Date().toISOString();
  const originalDoi = typeof values.doi === "string" ? values.doi : null;
  return {
    id: `${source}-${sourceRecordId}`,
    title: values.title ?? null,
    authors: values.authors ?? [],
    doi: normalizeDoi(values.doi),
    publicationDate: validIsoDate(values.publicationDate),
    publicationYear: values.publicationYear ?? null,
    venue: values.venue ?? null,
    publisher: values.publisher ?? null,
    resourceType: values.resourceType ?? null,
    publicationType: values.publicationType ?? null,
    abstract: values.abstract ?? null,
    url: values.url ?? null,
    version: values.version ?? null,
    license: values.license ?? null,
    source,
    sourceRecordId,
    sourceIdentifiers: values.sourceIdentifiers ?? {},
    firstDiscoveredAt: now,
    lastVerifiedAt: now,
    verificationStatus: "pending",
    confidence: values.confidence ?? 0,
    relatedIdentifiers: values.relatedIdentifiers ?? [],
    provenance: {
      providerName: source,
      providerRecordId: sourceRecordId,
      sourceUrl,
      retrievalTimestamp: now,
      normalizationTimestamp: now,
      originalDoi,
      validationResult: "needs_manual_review",
      conflicts: [],
      approvalStatus: "unapproved",
    },
  };
}
