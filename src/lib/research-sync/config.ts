export type ResearchSyncConfig = {
  orcid: string;
  displayName: string;
  knownNameVariants: string[];
  organizationAliases: string[];
  contactEmail?: string;
  sourceIdentifiers: {
    orcid: string;
    crossref: string;
    datacite: string;
    zenodo: string;
  };
  sync: {
    maxResultsPerSource: number;
    timeoutMs: number;
    maxRetries: number;
    retryBaseMs: number;
  };
};

export const researchSyncConfig: ResearchSyncConfig = {
  orcid: "0009-0009-7113-5539",
  displayName: "Rakesh Kumar Agrawal",
  knownNameVariants: [
    "Rakesh Kumar Agrawal",
    "Rakesh K. Agrawal",
    "Rakesh Agrawal",
  ],
  organizationAliases: [
    "Enterprise Intelligence Lab",
  ],
  contactEmail: undefined,
  sourceIdentifiers: {
    orcid: "https://pub.orcid.org/v3.0",
    crossref: "https://api.crossref.org",
    datacite: "https://api.datacite.org",
    zenodo: "https://zenodo.org/api",
  },
  sync: {
    maxResultsPerSource: 100,
    timeoutMs: 15000,
    maxRetries: 3,
    retryBaseMs: 500,
  },
};
