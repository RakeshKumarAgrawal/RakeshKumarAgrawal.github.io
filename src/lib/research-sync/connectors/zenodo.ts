import type { ResearchSyncConfig } from "../config";
import { createBaseRecord } from "../normalizer";
import type { Connector, ResearchRecord } from "../types";
import { fetchJson } from "./base";

export function parseZenodoWorks(payload: unknown): ResearchRecord[] {
  const root = Array.isArray(payload) ? payload : (payload as { hits?: { hits?: unknown[] } }).hits?.hits ?? [];
  return root.map((itemValue) => {
    const item = itemValue as {
      id?: number; links?: { self_html?: string; doi?: string }; metadata?: Record<string, unknown>;
    };
    const metadata = item.metadata ?? {};
    const creators = (metadata.creators as Array<{ name?: string }> | undefined) ?? [];
    const doi = typeof metadata.doi === "string" ? metadata.doi : null;
    const conceptDoi = typeof metadata.conceptdoi === "string" ? metadata.conceptdoi : null;
    const conceptRecId = typeof metadata.conceptrecid === "string" || typeof metadata.conceptrecid === "number"
      ? String(metadata.conceptrecid)
      : null;
    const date = typeof metadata.publication_date === "string" ? metadata.publication_date : null;
    const related = (metadata.related_identifiers as Array<{ identifier?: string }> | undefined)?.map((entry) => entry.identifier).filter((entry): entry is string => Boolean(entry)) ?? [];
    return createBaseRecord("zenodo", String(item.id ?? doi ?? "unknown"), item.links?.self_html ?? (doi ? `https://doi.org/${doi}` : null), {
      title: typeof metadata.title === "string" ? metadata.title : null,
      authors: creators.map((creator) => creator.name ?? "").filter(Boolean),
      doi,
      publicationDate: date,
      publicationYear: typeof metadata.publication_date === "string" ? Number(metadata.publication_date.slice(0, 4)) : null,
      resourceType: typeof metadata.resource_type === "object" && metadata.resource_type && "title" in metadata.resource_type ? String((metadata.resource_type as { title?: unknown }).title ?? "") : null,
      publicationType: typeof metadata.resource_type === "object" && metadata.resource_type && "type" in metadata.resource_type ? String((metadata.resource_type as { type?: unknown }).type ?? "") : null,
      abstract: typeof metadata.description === "string" ? metadata.description : null,
      url: item.links?.self_html ?? (doi ? `https://doi.org/${doi}` : null),
      version: typeof metadata.version === "string" ? metadata.version : null,
      license: typeof metadata.license === "object" && metadata.license && "id" in metadata.license ? String((metadata.license as { id?: unknown }).id ?? "") : null,
      relatedIdentifiers: [...new Set([...related, ...(conceptDoi ? [conceptDoi] : [])])],
      sourceIdentifiers: { zenodoId: String(item.id ?? ""), conceptDoi: conceptDoi ?? "", conceptRecId: conceptRecId ?? "" },
      confidence: doi ? 0.85 : 0.5,
    });
  });
}

export function createZenodoConnector(config: ResearchSyncConfig): Connector {
  return {
    source: "zenodo",
    async retrieve() {
      const records: ResearchRecord[] = [];
      const pageSize = 25;
      for (let page = 1; page <= 2 && records.length < config.sync.maxResultsPerSource; page += 1) {
        const query = encodeURIComponent(`"${config.displayName}" OR "${config.orcid}"`);
        const url = `${config.sourceIdentifiers.zenodo}/records?q=${query}&size=${pageSize}&page=${page}&sort=mostrecent`;
        const data = await fetchJson<unknown>(url, "zenodo", config, { timeoutMs: 30000, retries: 2 });
        const pageRecords = parseZenodoWorks(data);
        records.push(...pageRecords);
        if (pageRecords.length < pageSize) break;
      }
      return { records: records.slice(0, config.sync.maxResultsPerSource), warnings: [] };
    },
  };
}
