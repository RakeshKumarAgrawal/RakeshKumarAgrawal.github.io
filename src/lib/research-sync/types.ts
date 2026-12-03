export type SourceName = "orcid" | "crossref" | "datacite" | "zenodo";

export type VerificationStatus =
  | "pending"
  | "verified"
  | "needs_manual_review"
  | "conflict"
  | "rejected";

export type CandidateStatus =
  | "new_candidate"
  | "existing_match"
  | "metadata_update_candidate"
  | "duplicate"
  | "conflict"
  | "needs_manual_review"
  | "rejected";

export type ResearchRecord = {
  id: string;
  title: string | null;
  authors: string[];
  doi: string | null;
  publicationDate: string | null;
  publicationYear: number | null;
  venue: string | null;
  publisher: string | null;
  resourceType: string | null;
  publicationType: string | null;
  abstract: string | null;
  url: string | null;
  version: string | null;
  license: string | null;
  source: SourceName;
  sourceRecordId: string;
  sourceIdentifiers: Record<string, string>;
  firstDiscoveredAt: string;
  lastVerifiedAt: string;
  verificationStatus: VerificationStatus;
  confidence: number;
  relatedIdentifiers: string[];
  provenance: {
    providerName: SourceName;
    providerRecordId: string;
    sourceUrl: string | null;
    retrievalTimestamp: string;
    normalizationTimestamp: string;
    originalDoi: string | null;
    validationResult: "valid" | "needs_manual_review" | "rejected";
    conflicts: string[];
    approvalStatus: "unapproved";
  };
};

export type SourceStatus = {
  source: SourceName;
  status: "success" | "partial" | "error";
  recordsDiscovered: number;
  recordsNormalized: number;
  warnings: string[];
  errors: string[];
};

export type ExistingResearchRecord = {
  id: string;
  title: string;
  authors: string[];
  doi: string | null;
  publicationDate: string | null;
  publicationType: string | null;
  abstract: string | null;
  url: string | null;
  source: "curated";
};

export type Candidate = {
  status: CandidateStatus;
  record: ResearchRecord;
  existingId: string | null;
  conflicts: string[];
  proposedChanges: Array<{
    field: string;
    existingValue: unknown;
    candidateValue: unknown;
  }>;
};

export type Connector = {
  source: SourceName;
  retrieve(): Promise<{ records: ResearchRecord[]; warnings: string[] }>;
};
