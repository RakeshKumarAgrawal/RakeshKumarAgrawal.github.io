import { describe, expect, it } from "vitest";

import { globalSearchEntries } from "@/data/globalSearchIndex";
import { publicationsLibrary } from "@/data/publicationsLibrary";
import { getResearchDomainBySlug } from "@/data/researchDomains";

describe("publications library", () => {
  const findUniquePublication = (slug: string) => {
    const records = publicationsLibrary.filter((item) => item.slug === slug);

    expect(records).toHaveLength(1);
    expect(publicationsLibrary.filter((item) => item.title === records[0]?.title)).toHaveLength(1);
    if (records[0]?.doi) {
      expect(publicationsLibrary.filter((item) => item.doi === records[0]?.doi)).toHaveLength(1);
    }
    return records[0];
  };

  it("includes the featured MDPI Enterprise AI Assurance article with verified metadata", () => {
    const publication = findUniquePublication("enterprise-ai-assurance-biomedical-diagnostics");

    expect(publication).toBeDefined();
    expect(publication).toMatchObject({
      title:
        "An Enterprise AI Assurance Framework for Biomedical Diagnostics: Integrating a Human Validation Boundary and a Multidimensional Assurance Score into a Lifecycle Governance Model.",
      category: "Journal Articles",
      status: "Published",
      publicationDate: "2026-11-05",
      doi: "10.3390/informatics13110186",
      articleUrl: "https://www.mdpi.com/2227-9709/13/11/186",
      featured: true,
      frameworkConceptualization:
        "Framework conceptualization: Rakesh Kumar Agrawal and Ather Husain.",
      scholarlyMetadata: {
        journalName: "Informatics",
        publisher: "MDPI",
        volume: 13,
        issue: 11,
        articleNumber: "186",
      },
    });
    expect(publication?.authors).toEqual([
      "Rakesh Kumar Agrawal",
      "Ather Husain",
      "Wasim Mohammed Amin Tambe",
      "Pankaj Kumar Yadav",
      "Anjan Chatterjee",
    ]);
    expect(publication?.abstract).toContain("has not been empirically validated");
    expect(publication?.relatedResearchLinks).toContainEqual({
      title: "Enterprise AI Assurance and Responsible AI research",
      href: "/research/responsible-ai",
    });
    expect(getResearchDomainBySlug("responsible-ai")?.relatedPublications).toContainEqual({
      title: publication?.title,
      href: "/publications/enterprise-ai-assurance-biomedical-diagnostics/",
      description: publication?.citation,
    });
    expect(getResearchDomainBySlug("enterprise-ai-governance")?.relatedPublications).toContainEqual(
      expect.objectContaining({ title: publication?.title }),
    );
    expect(getResearchDomainBySlug("healthcare-ai")?.relatedPublications).toContainEqual(
      expect.objectContaining({ title: publication?.title }),
    );
  });

  it("includes the IJGIS digital-twins article with its synthetic-dataset evaluation", () => {
    const publication = findUniquePublication("dynamic-constitutional-control-agentic-enterprise-digital-twins");

    expect(publication).toMatchObject({
      title: "Dynamic Constitutional Control of Agentic Enterprise Digital Twins via Meta-Governor Agents",
      authors: ["Rakesh Kumar Agrawal"],
      category: "Journal Articles",
      status: "Published",
      publication: "International Journal of Global Innovations and Solutions (IJGIS), 3(8), September 2026",
      publicationDate: "2026-09-01",
      doi: "10.63412/8byqcw98",
      articleUrl: "https://ijgis.org/home/article/view/78",
      scholarlyMetadata: {
        journalName: "International Journal of Global Innovations and Solutions",
        volume: 3,
        issue: 8,
      },
    });
    expect(publication?.abstract).toContain("synthetic enterprise governance dataset");
    expect(publication?.abstract).toContain("does not establish real-world enterprise deployment");
    expect(publication?.keywords).toEqual([
      "Agentic AI",
      "Enterprise Digital Twins",
      "Human-in-the-loop",
      "Trustworthy AI",
      "Explainable AI",
      "Meta-Governor Agents",
      "Constitutional AI",
      "Algorithmic Fairness",
      "Transparency and Accountability",
    ]);
    expect(getResearchDomainBySlug("agentic-ai")?.relatedPublications).toContainEqual(
      expect.objectContaining({ title: publication?.title }),
    );
  });

  it("includes the IJGIS BQEB article with bounded reproducibility claims", () => {
    const publication = findUniquePublication("bqeb-reproducibility-first-energy-ai-benchmarking");

    expect(publication).toMatchObject({
      title: "BQEB: A Reproducibility-First Architecture for Modular Energy AI Benchmarking",
      authors: ["Rakesh Kumar Agrawal"],
      category: "Journal Articles",
      status: "Published",
      publication: "International Journal of Global Innovations and Solutions (IJGIS), 3(10), October 2026",
      publicationDate: "2026-10-31",
      doi: "10.63412/8cwwr131",
      articleUrl: "https://ijgis.org/home/article/view/82",
      scholarlyMetadata: {
        journalName: "International Journal of Global Innovations and Solutions",
        volume: 3,
        issue: 10,
      },
    });
    expect(publication?.abstract).toContain("15 real executions");
    expect(publication?.abstract).toContain("Cross-environment reproducibility");
    expect(publication?.abstract).toContain("remain pending or future work");
    expect(publication?.relatedResearchLinks).toContainEqual({
      title: "BQEB Reproducibility Architecture artifact",
      href: "https://doi.org/10.5281/zenodo.22291930",
    });
    expect(publication?.relatedResearchLinks).toContainEqual({
      title: "BQEB ForecastBench benchmark",
      href: "https://doi.org/10.5281/zenodo.21735978",
    });
    expect(getResearchDomainBySlug("decision-intelligence")?.relatedPublications).toContainEqual(
      expect.objectContaining({ title: publication?.title }),
    );
  });

  it("includes the Springer governed cognitive enterprise article without empirical-validation claims", () => {
    const publication = findUniquePublication("governed-cognitive-enterprises-gcea");

    expect(publication).toMatchObject({
      title:
        "A reference architecture for governed cognitive enterprises combining knowledge memory and decision intelligence with agentic AI under continuous assurance",
      authors: ["Rakesh Kumar Agrawal", "Wasim Mohammed Amin Tambe"],
      category: "Journal Articles",
      status: "Published",
      publicationDate: "2026-11-19",
      doi: "10.1007/s44163-026-02719-6",
      articleUrl: "https://link.springer.com/article/10.1007/s44163-026-02719-6",
      scholarlyMetadata: {
        journalName: "Discover Artificial Intelligence",
        publisher: "Springer Nature",
        volume: 6,
        articleNumber: "1907",
      },
    });
    expect(publication?.abstract).toContain("Human Accountability Boundary");
    expect(publication?.abstract).toContain("Cognitive Enterprise Readiness Index");
  });

  it("includes the IJGIS TwinAgentBench pilot with full-scale evaluation left future", () => {
    const publication = findUniquePublication("bqeb-twin-agent-bench");

    expect(publication).toMatchObject({
      title:
        "BQEB TwinAgentBench: A Reproducibility-First Benchmark for Digital Twins and Multi-Agent AI in Trustworthy Energy Systems",
      authors: ["Rakesh Kumar Agrawal"],
      category: "Journal Articles",
      status: "Published",
      publicationDate: "2026-11-26",
      doi: "10.63412/psd6sm57",
      articleUrl: "https://ijgis.org/home/article/view/86",
      scholarlyMetadata: {
        journalName: "International Journal of Global Innovations and Solutions",
        publisher: "The New World Foundation",
        volume: 3,
        issue: 11,
      },
    });
    expect(publication?.abstract).toContain("eight benchmark tasks");
    expect(publication?.abstract).toContain("eleven component metrics");
    expect(publication?.abstract).toContain("three tasks");
    expect(publication?.abstract).toContain("remains future work");
  });

  it("includes each IEEE and Medium professional article exactly once with verified metadata", () => {
    const articles = [
      {
        title: "Deploying AI Agents in Enterprise Systems",
        publisher: "IEEE Computer Society Tech News",
        date: "2026-12-02",
        url: "https://www.computer.org/publications/tech-news/trends/deploying-ai-agents-enterprise-systems",
        authors: ["Rakesh Agrawal"],
      },
      {
        title: "Beyond AI Agents: The Case for an Enterprise AI Control Plane",
        publisher: "IEEE Computer Society Tech News",
        date: "2026-10-29",
        url: "https://www.computer.org/publications/tech-news/trends/next-gen-computing-beyond-ai-agents",
      },
      {
        title: "The New AI Engineer: Skills Beyond Prompting That Will Matter in 2030",
        publisher: "IEEE Computer Society Tech News",
        date: "2026-11-05",
        url: "https://www.computer.org/publications/tech-news/build-your-career/ai-engineer-skills-future",
      },
      {
        title: "From CMDB to Dynamic Digital Twins: Lessons Learned in Building Enterprise Digital Brains",
        publisher: "IEEE Computer Society Tech News",
        date: "2026-04-25",
        url: "https://www.computer.org/publications/tech-news/trends/building-enterprise-digital-brains",
      },
      {
        title: "When Traffic Signals Fail: How Trustworthy AI Could Help Cities Keep Moving",
        publisher: "Medium",
        date: "2026-11-04",
        url: "https://medium.com/@rakesh1608/when-traffic-signals-fail-how-trustworthy-ai-could-help-cities-keep-moving-cdbdbe2cd63b",
      },
      {
        title: "The Authority Plane: A Runtime Architecture for Governing Autonomous Enterprise AI",
        publisher: "Medium",
        date: "2026-11-03",
        url: "https://medium.com/@rakesh1608/the-authority-plane-a-runtime-architecture-for-governing-autonomous-enterprise-ai-8e9f3ce44bd8",
      },
      {
        title: "The Agent Is Not the Application: Six Operational Controls for Enterprise AI",
        publisher: "Medium",
        date: "2026-11-01",
        url: "https://medium.com/@rakesh1608/the-agent-is-not-the-application-six-operational-controls-for-enterprise-ai-2491dfdc6c20",
      },
      {
        title:
          "The Silent Drift of AI Authority: When Enterprise Systems Start Changing Decisions Without Changing Their Code",
        publisher: "Medium",
        date: "2026-10-30",
        url: "https://medium.com/@rakesh1608/the-silent-drift-of-ai-authority-when-enterprise-systems-start-changing-bdd08d99d629",
      },
    ];

    for (const article of articles) {
      const records = publicationsLibrary.filter((item) => item.articleUrl === article.url);

      expect(records).toHaveLength(1);
      expect(records[0]).toMatchObject({
        title: article.title,
        category: "Professional Articles",
        status: "Published",
        authors: "authors" in article ? article.authors : ["Rakesh Kumar Agrawal"],
        publication: article.publisher,
        publicationDate: article.date,
        doi: null,
        articleUrl: article.url,
      });
      expect(records[0]?.abstract).toBeTruthy();
      expect(records[0]?.keywords.length).toBeGreaterThan(0);
      expect(records[0]?.scholarlyMetadata).toBeUndefined();
      expect(globalSearchEntries).toContainEqual(
        expect.objectContaining({
          title: article.title,
          description: records[0]?.abstract,
          keywords: expect.arrayContaining([article.publisher, article.url]),
        }),
      );
    }

    expect(publicationsLibrary.filter((item) => articles.some((article) => article.title === item.title))).toHaveLength(
      articles.length,
    );
  });

  it("includes the IEEE Computer Society Member Spotlight as professional recognition", () => {
    const publication = findUniquePublication(
      "ieee-computer-society-member-spotlight-rakesh-kumar-agrawal",
    );

    expect(publication).toMatchObject({
      title: "Member Spotlight: Rakesh Kumar Agrawal, Senior IT Consultant",
      category: "Professional Recognition",
      status: "Published",
      publication: "IEEE Computer Society",
      publicationDate: "2026-11-24",
      doi: null,
      articleUrl:
        "https://www.computer.org/publications/tech-news/community-voices/spotlight-rakesh-kumar-agrawal",
    });
  });

  it("includes the verified LinkedIn article and newsletter editions once each", () => {
    const records = [
      {
        slug: "linkedin-modern-tech-hiring-paradox",
        url: "https://www.linkedin.com/pulse/modern-tech-hiring-paradox-you-need-experience-get-agrawal-phd-mba-bjd3e",
        category: "Professional Articles",
        date: "2026-11-19",
      },
      {
        slug: "enterprise-ai-resilience-linkedin-newsletter-edition-11",
        url: "https://www.linkedin.com/pulse/enterprise-ai-resilience-designing-autonomous-can-agrawal-phd-mba-zdy3c",
        category: "Newsletter Editions",
        date: "2026-10-26",
      },
      {
        slug: "enterprise-agentops-linkedin-newsletter-edition-10",
        url: "https://www.linkedin.com/pulse/enterprise-agentops-operating-autonomous-ai-systems-scale-agrawal-ye9dc",
        category: "Newsletter Editions",
        date: "2026-09-29",
      },
      {
        slug: "enterprise-ai-native-architecture-linkedin-newsletter-edition-9",
        url: "https://www.linkedin.com/pulse/enterprise-ai-native-architecture-designing-rakesh-agrawal-rigrc",
        category: "Newsletter Editions",
        date: "2026-08-31",
      },
      {
        slug: "enterprise-ai-assurance-linkedin-newsletter-edition-7",
        url: "https://www.linkedin.com/pulse/enterprise-ai-assurance-building-trustworthy-systems-scale-agrawal-mhdlc",
        category: "Newsletter Editions",
        date: "2026-07-27",
      },
      {
        slug: "enterprise-ai-control-plane-linkedin-newsletter-edition-6",
        url: "https://www.linkedin.com/pulse/enterprise-ai-control-plane-why-agent-governance-must-rakesh-agrawal-vajcc",
        category: "Newsletter Editions",
        date: "2026-07-20",
      },
    ];

    for (const record of records) {
      expect(findUniquePublication(record.slug)).toMatchObject({
        articleUrl: record.url,
        category: record.category,
        publicationDate: record.date,
        publication: record.category === "Professional Articles" ? "LinkedIn" : expect.stringContaining("Enterprise Intelligence Lab"),
      });
    }

    expect(publicationsLibrary.filter((item) => records.some((record) => item.articleUrl === record.url))).toHaveLength(
      records.length,
    );
  });
});
