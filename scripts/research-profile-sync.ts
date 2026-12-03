import fs from "node:fs";
import path from "node:path";
import { researchSyncConfig } from "../src/lib/research-sync/config";
import { createOrcidConnector } from "../src/lib/research-sync/connectors/orcid";
import { createCrossrefConnector } from "../src/lib/research-sync/connectors/crossref";
import { createDataCiteConnector } from "../src/lib/research-sync/connectors/datacite";
import { createZenodoConnector } from "../src/lib/research-sync/connectors/zenodo";
import { buildCandidateArtifact, buildMarkdownReport } from "../src/lib/research-sync/report";
import { runSync } from "../src/lib/research-sync/sync";
import type { ExistingResearchRecord } from "../src/lib/research-sync/types";

function loadExistingRecords(): ExistingResearchRecord[] {
  const records: ExistingResearchRecord[] = [];
  const publicationJson = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), "src/data/publicationsLibrary.json"), "utf8"),
  ) as { publications: Array<{ slug: string; title: string; authors: string[]; doi: string | null; publicationDate: string; publicationType?: string; abstract: string; articleUrl?: string }> };
  for (const item of publicationJson.publications) {
    records.push({
      id: item.slug,
      title: item.title,
      authors: item.authors,
      doi: item.doi,
      publicationDate: item.publicationDate,
      publicationType: item.publicationType ?? null,
      abstract: item.abstract,
      url: item.articleUrl ?? null,
      source: "curated",
    });
  }
  const datasetSource = fs.readFileSync(path.join(process.cwd(), "src/data/datasets.ts"), "utf8");
  const blocks = datasetSource.match(/\{\s*title:\s*"[^"]+"[\s\S]*?(?=\n\s*\},?\n\s*\{|$)/g) ?? [];
  for (const block of blocks) {
    const title = block.match(/title:\s*"([^"]+)"/)?.[1];
    const doi = block.match(/identifier:\s*"([^"]+)"/)?.[1];
    const date = block.match(/publicationDate:\s*"([^"]+)"/)?.[1];
    if (!title) continue;
    records.push({
      id: `dataset-${title}`,
      title,
      authors: [researchSyncConfig.displayName],
      doi: doi ?? null,
      publicationDate: date ?? null,
      publicationType: "Dataset",
      abstract: null,
      url: doi ? `https://doi.org/${doi}` : null,
      source: "curated",
    });
  }
  return records;
}

async function main() {
  const existingRecords = loadExistingRecords();
  const connectors = [
    createOrcidConnector(researchSyncConfig),
    createCrossrefConnector(researchSyncConfig),
    createDataCiteConnector(researchSyncConfig),
    createZenodoConnector(researchSyncConfig),
  ];
  const result = await runSync(connectors, existingRecords, researchSyncConfig);
  const artifact = buildCandidateArtifact(result.candidates, result.sourceStatuses);
  const markdown = buildMarkdownReport(result.candidates, result.sourceStatuses, artifact.runTimestamp);
  const outputDir = process.env.RESEARCH_SYNC_OUTPUT_DIR ?? path.join(process.cwd(), "artifacts/research-sync");
  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(path.join(outputDir, "research-sync-candidates.json"), JSON.stringify(artifact, null, 2));
  fs.writeFileSync(path.join(outputDir, "research-sync-source-status.json"), JSON.stringify({ runTimestamp: artifact.runTimestamp, sourceStatus: result.sourceStatuses }, null, 2));
  fs.writeFileSync(path.join(outputDir, "research-sync-report.md"), markdown);
  console.log(`Wrote research sync artifacts to ${outputDir}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
