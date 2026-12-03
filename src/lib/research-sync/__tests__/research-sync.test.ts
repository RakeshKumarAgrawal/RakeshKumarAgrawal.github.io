import { afterEach, describe, expect, it, vi } from "vitest";
import { researchSyncConfig } from "../config";
import { parseOrcidWorks } from "../connectors/orcid";
import { parseCrossrefWorks } from "../connectors/crossref";
import { parseDataCiteWorks } from "../connectors/datacite";
import { parseZenodoWorks } from "../connectors/zenodo";
import { fetchJson } from "../connectors/base";
import { deduplicateRecords } from "../deduplicator";
import { normalizeDoi } from "../normalizer";
import { reconcileCandidate, runSync } from "../sync";
import type { Connector, ExistingResearchRecord, ResearchRecord } from "../types";
import { validateRecord } from "../validator";
import { createOrcidConnector } from "../connectors/orcid";
import { createCrossrefConnector } from "../connectors/crossref";
import { createDataCiteConnector } from "../connectors/datacite";
import { createZenodoConnector } from "../connectors/zenodo";
import { buildCandidateArtifact, buildMarkdownReport } from "../report";
import { compareMetadata } from "../diff";

afterEach(() => vi.restoreAllMocks());

function record(overrides: Partial<ResearchRecord> = {}): ResearchRecord {
  const now = "2026-12-02T00:00:00.000Z";
  return {
    id: "test-1", title: "Test Record", authors: ["Rakesh Kumar Agrawal"], doi: "10.1234/test",
    publicationDate: "2026-01-01", publicationYear: 2026, venue: null, publisher: null,
    resourceType: "journal-article", publicationType: "Journal Article", abstract: null,
    url: "https://doi.org/10.1234/test", version: null, license: null, source: "crossref",
    sourceRecordId: "test-1", sourceIdentifiers: {}, firstDiscoveredAt: now, lastVerifiedAt: now,
    verificationStatus: "verified", confidence: 0.9, relatedIdentifiers: [],
    provenance: {
      providerName: "crossref", providerRecordId: "test-1", sourceUrl: null,
      retrievalTimestamp: now, normalizationTimestamp: now, originalDoi: "10.1234/test",
      validationResult: "valid", conflicts: [], approvalStatus: "unapproved",
    },
    ...overrides,
  };
}

describe("research profile synchronization", () => {
  it("retrieves and normalizes all four connectors independently with mocked responses", async () => {
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request) => {
      const url = String(input);
      if (url.includes("pub.orcid.org") && url.includes("/works")) {
        return new Response(JSON.stringify({
          group: [{ "work-summary": [{ "put-code": 10, title: { title: { value: "ORCID Fixture" } }, "external-ids": { "external-id": [{ "external-id-type": "doi", "external-id-value": "10.1234/orcid" }] } }] }],
        }), { status: 200, headers: { "Content-Type": "application/json" } });
      }
      if (url.includes("api.crossref.org")) {
        return new Response(JSON.stringify({ message: { "next-cursor": "", items: [{ DOI: "10.1234/crossref", title: ["Crossref Fixture"], author: [{ given: "Rakesh", family: "Agrawal" }] }] } }), { status: 200 });
      }
      if (url.includes("api.datacite.org")) {
        return new Response(JSON.stringify({ data: [{ id: "10.1234/datacite", attributes: { doi: "10.1234/datacite", titles: [{ title: "DataCite Fixture" }], creators: [{ name: "Rakesh Kumar Agrawal" }], publicationYear: 2026, types: { resourceTypeGeneral: "Dataset" } } }] }), { status: 200 });
      }
      if (url.includes("zenodo.org/api")) {
        return new Response(JSON.stringify({ hits: { hits: [{ id: 20, metadata: { doi: "10.5281/zenodo.20", conceptdoi: "10.5281/zenodo.19", conceptrecid: "19", title: "Zenodo Fixture", creators: [{ name: "Rakesh Kumar Agrawal" }], publication_date: "2026-01-01", resource_type: { type: "dataset", title: "Dataset" } } }] } }), { status: 200 });
      }
      throw new Error(`Unexpected URL: ${url}`);
    }));

    const orcid = await createOrcidConnector(researchSyncConfig).retrieve();
    const crossref = await createCrossrefConnector(researchSyncConfig).retrieve();
    const datacite = await createDataCiteConnector(researchSyncConfig).retrieve();
    const zenodo = await createZenodoConnector(researchSyncConfig).retrieve();

    expect(orcid.records[0].source).toBe("orcid");
    expect(crossref.records[0].source).toBe("crossref");
    expect(datacite.records[0].source).toBe("datacite");
    expect(zenodo.records[0].source).toBe("zenodo");
  });

  it("normalizes DOI URLs and encoding", () => {
    expect(normalizeDoi("https://doi.org/10.1234/AbC")).toBe("10.1234/abc");
    expect(normalizeDoi("doi: 10.1234/Test")).toBe("10.1234/test");
  });

  it("parses ORCID grouped works once", () => {
    const records = parseOrcidWorks({
      group: [{
        "work-summary": [{
          "put-code": 42,
          title: { title: { value: "Grouped Work" } },
          "external-ids": { "external-id": [{ "external-id-type": "doi", "external-id-value": "10.1234/grouped" }] },
          "publication-date": { year: { value: "2026" } },
        }, { "put-code": 43, title: { title: { value: "Grouped Work" } } }],
      }],
    });
    expect(records).toHaveLength(1);
    expect(records[0].sourceRecordId).toBe("42");
  });

  it("parses Crossref, DataCite, and Zenodo provider responses", () => {
    expect(parseCrossrefWorks({
      message: { items: [{ DOI: "10.1234/a", title: ["Crossref"], author: [{ given: "Rakesh", family: "Agrawal" }], published: { "date-parts": [[2026, 2, 3]] } }] },
    })).toHaveLength(1);
    expect(parseDataCiteWorks({
      data: [{ id: "10.1234/b", attributes: { doi: "10.1234/b", titles: [{ title: "DataCite" }], creators: [{ name: "Rakesh Kumar Agrawal" }], publicationYear: 2026, types: { resourceTypeGeneral: "Dataset" } } }],
    })).toHaveLength(1);
    expect(parseZenodoWorks({
      hits: { hits: [{ id: 7, metadata: { doi: "10.5281/zenodo.7", title: "Zenodo", creators: [{ name: "Rakesh Kumar Agrawal" }], publication_date: "2026-01-01", resource_type: { type: "dataset", title: "Dataset" } } }] },
    })).toHaveLength(1);
  });

  it("deduplicates DOI matches and title matches without DOI", () => {
    const duplicate = record({ id: "test-2", sourceRecordId: "test-2", source: "orcid" });
    expect(deduplicateRecords([record(), duplicate])).toHaveLength(1);
    const titleOnly = record({ doi: null, id: "title-1", sourceRecordId: "title-1" });
    const titleOnlyDuplicate = record({ doi: null, id: "title-2", sourceRecordId: "title-2", source: "zenodo" });
    expect(deduplicateRecords([titleOnly, titleOnlyDuplicate])).toHaveLength(1);
  });

  it("validates missing authors and unknown authors", () => {
    expect(validateRecord(record({ authors: [] }), researchSyncConfig).verificationStatus).toBe("needs_manual_review");
    expect(validateRecord(record({ authors: ["Jane Doe"] }), researchSyncConfig).provenance.conflicts).toContain("Author identity could not be confirmed");
  });

  it("preserves curated records and creates review candidates", () => {
    const curated: ExistingResearchRecord = {
      id: "curated-1", title: "Existing Work", authors: ["Rakesh Kumar Agrawal"],
      doi: "10.1234/existing", publicationDate: "2026-01-01", publicationType: "Journal Article",
      abstract: "Curated", url: null, source: "curated",
    };
    const candidate = reconcileCandidate(validateRecord(record({ title: "Existing Work", doi: "10.1234/existing" }), researchSyncConfig), [curated]);
    expect(candidate.status).toBe("existing_match");
    expect(curated.title).toBe("Existing Work");
  });

  it("isolates source failures", async () => {
    const failing: Connector = { source: "orcid", retrieve: vi.fn().mockRejectedValue(new Error("offline")) };
    const working: Connector = { source: "crossref", retrieve: vi.fn().mockResolvedValue({ records: [record()], warnings: [] }) };
    const result = await runSync([failing, working], [], researchSyncConfig);
    expect(result.sourceStatuses.find((item) => item.source === "orcid")?.status).toBe("error");
    expect(result.sourceStatuses.find((item) => item.source === "crossref")?.status).toBe("success");
  });

  it("handles HTTP 429 and timeout errors", async () => {
    vi.stubGlobal("fetch", vi.fn()
      .mockResolvedValueOnce(new Response("{}", { status: 429, headers: { "retry-after": "0" } }))
      .mockRejectedValueOnce(new DOMException("The operation was aborted", "AbortError")));
    await expect(fetchJson("https://example.test", "crossref", { ...researchSyncConfig, sync: { ...researchSyncConfig.sync, maxRetries: 1 } })).rejects.toBeDefined();
  });

  it("deduplicates the same DOI across provider records", () => {
    const orcid = record({ id: "orcid-1", source: "orcid", sourceRecordId: "orcid-1" });
    const crossref = record({ id: "crossref-1", source: "crossref", sourceRecordId: "crossref-1" });
    const datacite = record({ id: "datacite-1", source: "datacite", sourceRecordId: "datacite-1" });
    const zenodo = record({ id: "zenodo-1", source: "zenodo", sourceRecordId: "zenodo-1" });
    expect(deduplicateRecords([orcid, crossref, datacite, zenodo])).toHaveLength(1);
  });

  it("preserves Zenodo versions and concept relationships", () => {
    const versionOne = record({ id: "zenodo-19", source: "zenodo", sourceRecordId: "19", doi: "10.5281/zenodo.19", version: "v1" });
    const versionTwo = record({ id: "zenodo-20", source: "zenodo", sourceRecordId: "20", doi: "10.5281/zenodo.20", version: "v2", relatedIdentifiers: ["10.5281/zenodo.19"] });
    const result = deduplicateRecords([versionOne, versionTwo]);
    expect(result).toHaveLength(2);
    expect(result[1].relatedIdentifiers).toContain("10.5281/zenodo.19");
  });

  it("matches author identity without merging unknown identities", () => {
    expect(validateRecord(record({ authors: ["Agrawal, Rakesh Kumar"] }), researchSyncConfig).verificationStatus).toBe("verified");
    expect(validateRecord(record({ authors: ["Unknown Researcher"] }), researchSyncConfig).verificationStatus).toBe("needs_manual_review");
  });

  it("detects conflicting curated metadata and never proposes automatic mutation", () => {
    const curated: ExistingResearchRecord = {
      id: "curated-1", title: "Curated Title", authors: ["Rakesh Kumar Agrawal"],
      doi: "10.1234/conflict", publicationDate: "2026-01-01", publicationType: "Journal Article",
      abstract: "Keep this abstract", url: "https://example.test/curated", source: "curated",
    };
    const comparison = compareMetadata(curated, record({
      title: "Provider Changed Title",
      doi: "10.1234/conflict",
      publicationType: "Dataset",
    }));
    expect(comparison.conflicts).toContain("Metadata conflict for title");
    expect(comparison.conflicts).toContain("Metadata conflict for publicationType");

    const candidate = reconcileCandidate(validateRecord(record({
      title: "Provider Changed Title",
      doi: "10.1234/conflict",
      publicationType: "Dataset",
    }), researchSyncConfig), [curated]);
    expect(candidate.status).toBe("conflict");
    expect(candidate.proposedChanges.length).toBeGreaterThan(0);
    expect(curated.title).toBe("Curated Title");
    expect(curated.abstract).toBe("Keep this abstract");
  });

  it("generates JSON and Markdown artifacts with source provenance and errors", () => {
    const candidate = reconcileCandidate(record({ id: "candidate-1" }), []);
    const sourceStatuses = [
      { source: "orcid" as const, status: "success" as const, recordsDiscovered: 1, recordsNormalized: 1, warnings: [], errors: [] },
      { source: "zenodo" as const, status: "error" as const, recordsDiscovered: 0, recordsNormalized: 0, warnings: [], errors: ["Timeout"] },
    ];
    const timestamp = "2026-12-02T20:00:00.000Z";
    const artifact = buildCandidateArtifact([candidate], sourceStatuses);
    const markdown = buildMarkdownReport([candidate], sourceStatuses, timestamp);
    expect(artifact.publicationMode).toBe("REVIEW");
    expect(artifact.candidates[0].record.provenance.providerName).toBe("crossref");
    expect(artifact.sourceStatus[1].errors).toContain("Timeout");
    expect(markdown).toContain(timestamp);
    expect(markdown).toContain("**zenodo**: error");
  });
});
