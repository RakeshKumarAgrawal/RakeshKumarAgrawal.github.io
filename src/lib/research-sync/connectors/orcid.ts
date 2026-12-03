import type { ResearchSyncConfig } from "../config";
import { createBaseRecord } from "../normalizer";
import type { Connector, ResearchRecord } from "../types";
import { fetchJson } from "./base";

export function parseOrcidWorks(payload: unknown): ResearchRecord[] {
  const root = payload as {
    group?: Array<{
      "work-summary"?: Array<{
        "put-code"?: number;
        title?: { title?: { value?: string } };
        "journal-title"?: { value?: string };
        "external-ids"?: { "external-id"?: Array<{ "external-id-type"?: string; "external-id-value"?: string }> };
        type?: string;
        "publication-date"?: { year?: { value?: string }; month?: { value?: string }; day?: { value?: string } };
        url?: { value?: string };
        "last-modified-date"?: { value?: number };
      }>;
    }>;
  };
  const retrievalTime = new Date().toISOString();
  return (root.group ?? []).flatMap((group) => {
    const summaries = group["work-summary"] ?? [];
    if (summaries.length === 0) return [];
    const work = summaries[0];
    const externalIds = work["external-ids"]?.["external-id"] ?? [];
    const doi = externalIds.find((item) => item["external-id-type"]?.toLowerCase() === "doi")?.["external-id-value"] ?? null;
    const recordId = String(work["put-code"] ?? externalIds[0]?.["external-id-value"] ?? `unknown-${retrievalTime}`);
    const date = work["publication-date"];
    const publicationDate = date?.year?.value
      ? `${date.year.value}${date.month?.value ? `-${date.month.value.padStart(2, "0")}` : ""}${date.day?.value ? `-${date.day.value.padStart(2, "0")}` : ""}`
      : null;
    const record = createBaseRecord("orcid", recordId, work.url?.value ?? `https://orcid.org/works/${recordId}`, {
      title: work.title?.title?.value ?? null,
      doi,
      publicationDate,
      publicationYear: date?.year?.value ? Number(date.year.value) : null,
      venue: work["journal-title"]?.value ?? null,
      publicationType: work.type ?? null,
      sourceIdentifiers: Object.fromEntries(externalIds.map((item) => [item["external-id-type"] ?? "identifier", item["external-id-value"] ?? ""])),
      confidence: doi ? 0.9 : 0.55,
    });
    return [record];
  });
}

export function createOrcidConnector(config: ResearchSyncConfig): Connector {
  return {
    source: "orcid",
    async retrieve() {
      const data = await fetchJson<unknown>(`${config.sourceIdentifiers.orcid}/${config.orcid}/works`, "orcid", config);
      return { records: parseOrcidWorks(data), warnings: [] };
    },
  };
}
