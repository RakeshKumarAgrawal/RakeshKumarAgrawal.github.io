import { createAuditMetadata, linkedInSource, withTraceability } from "./sources";

const articleSource = linkedInSource("https://www.linkedin.com/in/rakeshkumaragrawal/");

export const articles = {
  ...articleSource,
  eyebrow: "Articles",
  title: "LinkedIn Articles",
  description:
    "LinkedIn is the authoritative source for professional article records. Individually verified articles and newsletter editions are catalogued in the publications library; the publicly accessible activity feed is not a complete history.",
  ...withTraceability({
    source: articleSource,
    identifierType: "URL",
    identifier: "https://www.linkedin.com/in/rakeshkumaragrawal/",
  }),
  audit: createAuditMetadata({
    id: "articles-linkedin-authority",
    title: "LinkedIn Articles",
    sourceName: articleSource.sourceName,
    sourceURL: articleSource.sourceURL,
    identifierType: "URL",
    identifier: "https://www.linkedin.com/in/rakeshkumaragrawal/",
  }),
  items: [],
} as const;

