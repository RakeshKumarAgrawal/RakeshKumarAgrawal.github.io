import type { ResearchSyncConfig } from "../config";
import { createBaseRecord } from "../normalizer";
import type { Connector, ResearchRecord } from "../types";
import { fetchJson } from "./base";

export function parseCrossrefWorks(payload: unknown): ResearchRecord[] {
  const root = payload as { message?: { items?: unknown[] } };
  return (root.message?.items ?? []).map((itemValue, index) => {
    const item = itemValue as {
      DOI?: string; title?: string[]; author?: Array<{ given?: string; family?: string }>;
      published?: { "date-parts"?: number[][] }; "published-print"?: { "date-parts"?: number[][] };
      "container-title"?: string[]; publisher?: string; volume?: string; issue?: string;
      page?: string; URL?: string; type?: string;
    };
    const parts = item.published?.["date-parts"]?.[0] ?? item["published-print"]?.["date-parts"]?.[0];
    const date = parts?.length
      ? `${parts[0]}${parts[1] ? `-${String(parts[1]).padStart(2, "0")}` : ""}${parts[2] ? `-${String(parts[2]).padStart(2, "0")}` : ""}`
      : null;
    const authors = (item.author ?? []).map((author) => [author.given, author.family].filter(Boolean).join(" "));
    const doi = item.DOI ?? null;
    return createBaseRecord("crossref", doi ?? `crossref-${index}`, item.URL ?? (doi ? `https://doi.org/${doi}` : null), {
      title: item.title?.[0] ?? null,
      authors,
      doi,
      publicationDate: date,
      publicationYear: parts?.[0] ?? null,
      venue: item["container-title"]?.[0] ?? null,
      publisher: item.publisher ?? null,
      resourceType: item.type ?? null,
      publicationType: item.type ?? null,
      url: item.URL ?? (doi ? `https://doi.org/${doi}` : null),
      sourceIdentifiers: { doi: doi ?? "", crossrefType: item.type ?? "" },
      confidence: doi && authors.length ? 0.85 : 0.5,
    });
  });
}

export function createCrossrefConnector(config: ResearchSyncConfig): Connector {
  return {
    source: "crossref",
    async retrieve() {
      const records: ResearchRecord[] = [];
      const warnings: string[] = [];
      for (const name of [config.displayName, ...config.knownNameVariants]) {
        let cursor = "*";
        for (let page = 0; page < 2 && records.length < config.sync.maxResultsPerSource; page += 1) {
          const cursorUrl = `${config.sourceIdentifiers.crossref}/works?query.author=${encodeURIComponent(name)}&filter=from-pub-date:2000-01-01&rows=25&cursor=${encodeURIComponent(cursor)}`;
          const data = await fetchJson<{ message?: { "next-cursor"?: string; items?: unknown[] } }>(cursorUrl, "crossref", config);
          const pageRecords = parseCrossrefWorks(data);
          records.push(...pageRecords);
          cursor = data.message?.["next-cursor"] ?? "";
          if (!cursor || pageRecords.length < 25) break;
        }
        if (records.length >= config.sync.maxResultsPerSource) break;
      }
      return { records: records.slice(0, config.sync.maxResultsPerSource), warnings };
    },
  };
}
