import { describe, expect, it } from "vitest";

import {
  dashboardMetrics,
  dashboardSynchronizationModel,
} from "@/data/dashboardMetrics";
import { openScienceCards } from "@/data/executiveDashboard";
import { openScienceProfiles } from "@/data/openScienceProfiles";
import { scholarlyProfiles } from "@/data/scholarlyProfiles";
import { dataciteProfile } from "@/lib/dataciteProfile";

describe("scholarly profile synchronization", () => {
  it("derives every scholarly profile consumer from the authoritative collection", () => {
    const names = scholarlyProfiles.map((profile) => profile.name);
    const synchronizationNames = scholarlyProfiles.map((profile) => profile.synchronizationName);
    const metric = dashboardMetrics.find((item) => item.source === "scholarlyProfiles");

    expect(scholarlyProfiles).toHaveLength(8);
    expect(metric?.value).toBe(scholarlyProfiles.length);
    expect(metric?.breakdown.map((item) => item.label)).toEqual(names);
    expect(metric?.actionLabel).toBe("Explore Research Profiles");
    expect(metric?.footer).toBe("Updated automatically from verified scholarly sources.");
    expect(openScienceProfiles.map((profile) => profile.title)).toEqual(names);
    expect(openScienceCards.map((profile) => profile.title)).toEqual(names);
    expect(dataciteProfile.externalProfiles.map((profile) => profile.label)).toEqual(names);
    expect(dashboardSynchronizationModel.authoritativeSources.slice(0, scholarlyProfiles.length)).toEqual(
      synchronizationNames,
    );
  });

  it("keeps only source-attributed snapshot dates in the dashboard metrics", () => {
    const scholarProfile = openScienceProfiles.find((profile) => profile.slug === "google-scholar");
    const citationMetric = dashboardMetrics.find((metric) => metric.id === "google-scholar-citations");
    const wosMetric = dashboardMetrics.find((metric) => metric.id === "total-publications");

    expect(scholarProfile?.citationSnapshot).toMatchObject({
      snapshotDate: "2026-12-02",
      metrics: {
        citations: { all: 93, since2021: 93 },
        hIndex: { all: 6, since2021: 6 },
        i10Index: { all: 6, since2021: 6 },
      },
      yearlyCitations: [
        { year: 2025, count: 11 },
        { year: 2026, count: 82 },
      ],
    });
    expect(citationMetric).toMatchObject({
      value: 93,
      source: "googleScholarCitationsSnapshot",
      lastUpdated: "2026-12-02",
    });
    expect(wosMetric).toMatchObject({
      value: 21,
      source: "webOfSciencePublicationsSnapshot",
      lastUpdated: "2026-12-02",
    });
    expect(wosMetric?.breakdown).toEqual([]);
    expect(dashboardMetrics.map((metric) => metric.id)).not.toContain("datacite-works");
    expect(dashboardMetrics.map((metric) => metric.id)).not.toContain("datacite-citations");
    expect(dashboardMetrics.map((metric) => metric.id)).not.toContain("datacite-downloads");
    expect(
      dashboardMetrics.filter((metric) => metric.lastUpdated !== null).map((metric) => metric.id),
    ).toEqual(["total-publications", "google-scholar-citations"]);
    expect(dataciteProfile.researchMetrics).toEqual({
      works: null,
      citations: null,
      views: null,
      downloads: null,
    });
  });
});
