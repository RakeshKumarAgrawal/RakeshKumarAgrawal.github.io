import type { ResearchSyncConfig } from "../config";
import { createBaseRecord } from "../normalizer";
import type { Connector, ResearchRecord } from "../types";
import { fetchJson } from "./base";

export function parseDataCiteWorks(payload: unknown): ResearchRecord[] {
  const root = payload as { data?: Array<{ id: string; attributes: Record<string, unknown> }> };
  return (root.data ?? []).map((entry) => {
    const attr = entry.attributes;
    const titles = attr.titles as Array<{ title?: string }> | undefined;
    const creators = attr.creators as Array<{ name?: string }> | undefined;
    const types = attr.types as Record<string, unknown> | undefined;
    const identifiers = attr.identifiers as Array<{ identifier?: string; identifierType?: string }> | undefined;
    const doi = typeof attr.doi === "string" ? attr.doi : null;
    const year = typeof attr.publicationYear === "number" ? attr.publicationYear : null;
    const landing = typeof attr.url === "string" ? attr.url : null;
    const description = typeof attr.description === "string" ? attr.description : null;
    const subjects = (attr.subjects as Array<{ subject?: string }> | undefined)?.map((item) => item.subject).filter((item): item is string => Boolean(item)) ?? [];
    return createBaseRecord("datacite", entry.id, landing, {
      title: titles?.[0]?.title ?? null,
      authors: (creators ?? []).map((creator) => creator.name ?? "").filter(Boolean),
      doi,
      publicationYear: year,
      publicationDate: year ? `${year}-01-01` : null,
      publisher: typeof attr.publisher === "string" ? attr.publisher : null,
      resourceType: typeof types?.resourceTypeGeneral === "string" ? types.resourceTypeGeneral : null,
      abstract: description,
      url: landing,
      sourceIdentifiers: {
        ...Object.fromEntries((identifiers ?? []).map((item) => [item.identifierType ?? "identifier", item.identifier ?? ""])),
        subjects: subjects.join("; "),
      },
      relatedIdentifiers: (attr.relatedIdentifiers as Array<{ relatedIdentifier?: string }> | undefined)?.map((item) => item.relatedIdentifier).filter((item): item is string => Boolean(item)) ?? [],
      confidence: doi ? 0.8 : 0.45,
    });
  });
}

export function createDataCiteConnector(config: ResearchSyncConfig): Connector {
  return {
    source: "datacite",
    async retrieve() {
      const records: ResearchRecord[] = [];
      for (let page = 1; page <= 4 && records.length < config.sync.maxResultsPerSource; page += 1) {
        const url = `${config.sourceIdentifiers.datacite}/dois?page[size]=25&page[number]=${page}&query=creators.name:${encodeURIComponent(config.displayName)} OR creators.nameIdentifiers.nameIdentifier:${encodeURIComponent(config.orcid)}`;
        const data = await fetchJson<unknown>(url, "datacite", config);
        const pageRecords = parseDataCiteWorks(data);
        records.push(...pageRecords);
        if (pageRecords.length < 25) break;
      }
      return { records: records.slice(0, config.sync.maxResultsPerSource), warnings: [] };
    },
  };
}
