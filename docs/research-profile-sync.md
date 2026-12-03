# Research Profile Data Synchronization

## Overview

Phase 1 discovers public scholarly metadata from ORCID, Crossref, DataCite, and Zenodo. It is a read-only review system: discovered records are normalized, reconciled, and exported as reports. It never updates, deletes, or publishes curated website data.

## Architecture

The implementation is under `src/lib/research-sync/`:

- `config.ts` owns the researcher identity and synchronization settings.
- `connectors/` contains independent provider integrations.
- `normalizer.ts`, `deduplicator.ts`, and `validator.ts` normalize and validate records.
- `diff.ts` proposes metadata changes without mutation.
- `sync.ts` reconciles candidates against the existing publications and datasets.
- `report.ts` generates Markdown and machine-readable review artifacts.

## Sources

Public endpoints are:

- ORCID Public API: `https://pub.orcid.org/v3.0`
- Crossref REST API: `https://api.crossref.org`
- DataCite REST API: `https://api.datacite.org`
- Zenodo production API: `https://zenodo.org/api`

No provider credentials are required. Provider requests include a descriptive User-Agent, bounded timeouts, retries, rate-limit handling, and pagination limits.

## Identity

The configured ORCID is `0009-0009-7113-5539`. The display name and known name variants are defined once in `src/lib/research-sync/config.ts`.

## Synchronization

Run manually:

```powershell
npm run research-sync
```

Artifacts are written to `artifacts/research-sync/` locally or to the workflow runner temporary directory in GitHub Actions.

The workflow runs every Monday at 03:17 UTC and supports `workflow_dispatch`. It has `contents: read` permission and only checks out code, runs synchronization, and uploads artifacts. It has no commit, push, branch, pull request, merge, or deployment action.

## Candidate statuses

- `new_candidate`: a DOI-backed record not found in curated data.
- `existing_match`: confirmed match with no proposed field change.
- `metadata_update_candidate`: reviewable metadata difference.
- `duplicate`: repeated source or DOI match.
- `conflict`: provider or curated metadata disagrees.
- `needs_manual_review`: DOI missing, identity ambiguous, or validation incomplete.
- `rejected`: missing required title or otherwise invalid.

## Provenance

Every normalized record includes provider, provider record ID, source URL, retrieval time, normalization time, original DOI, validation result, conflicts, and unapproved status. Retrieval timestamps are not publication dates.

## Review procedure

Download the workflow artifact and inspect `research-sync-candidates.json` and `research-sync-report.md`. Candidate records remain unapproved and are not displayed on the public website. A separate approved future workflow would be required to create a branch and pull request.

## Preservation and limitations

The reconciliation compares against existing publication and dataset records without mutating them. API results do not replace or delete manually curated records. DOI is preferred for identity matching; title/year/author matching is fallback evidence only and never silently merges uncertain records.

Zenodo versions are preserved by source record and related identifiers. No dataset files are downloaded. Provider API failures affect only that provider. Provider metadata remains distinguishable from manually curated and verified record metadata.
