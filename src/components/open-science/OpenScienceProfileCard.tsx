import Card from "@/components/ui/Card";

import type { OpenScienceProfile } from "@/data/openScienceProfiles";

import OpenScienceArtifactList from "./OpenScienceArtifactList";

type OpenScienceProfileCardProps = {
  profile: OpenScienceProfile;
};

const logoToneClass: Record<OpenScienceProfile["logoTone"], string> = {
  scholar: "border-blue-300/40 bg-blue-500/20 text-blue-100",
  orcid: "border-emerald-300/40 bg-emerald-500/20 text-emerald-100",
  researchgate: "border-cyan-300/40 bg-cyan-500/20 text-cyan-100",
  zenodo: "border-indigo-300/40 bg-indigo-500/20 text-indigo-100",
  dataverse: "border-amber-300/40 bg-amber-500/20 text-amber-100",
  ieee: "border-sky-300/40 bg-sky-500/20 text-sky-100",
  github: "border-slate-300/40 bg-slate-500/20 text-slate-100",
  lab: "border-violet-300/40 bg-violet-500/20 text-violet-100",
};

export default function OpenScienceProfileCard({ profile }: OpenScienceProfileCardProps) {
  const citationSnapshot = profile.citationSnapshot;
  const citationMetrics = citationSnapshot
    ? [
        { label: "Citations", values: citationSnapshot.metrics.citations },
        { label: "h-index", values: citationSnapshot.metrics.hIndex },
        { label: "i10-index", values: citationSnapshot.metrics.i10Index },
      ]
    : [];
  const maxCitationCount = citationSnapshot
    ? Math.max(...citationSnapshot.yearlyCitations.map(({ count }) => count), 1)
    : 1;

  return (
    <Card className="space-y-5 p-6">
      <div className="flex items-start gap-4">
        <span
          className={`inline-flex h-12 min-w-12 items-center justify-center rounded-2xl border text-xs font-semibold uppercase tracking-[0.2em] ${logoToneClass[profile.logoTone]}`}
          aria-hidden="true"
        >
          {profile.logoText}
        </span>

        <div className="space-y-2">
          <h3 className="font-display text-2xl font-semibold tracking-tight text-foreground">{profile.title}</h3>
          <p className="text-sm leading-7 text-muted">{profile.description}</p>
        </div>
      </div>

      <div className="space-y-3 rounded-2xl border border-border/70 bg-surface/60 p-4">
        <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Research Focus</h4>
        <p className="text-sm leading-7 text-muted">{profile.researchFocus}</p>
      </div>

      <div className="space-y-3 rounded-2xl border border-dashed border-border/80 bg-background/40 p-4">
        <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">
          {profile.citationSnapshot ? "Google Scholar snapshot" : "Latest Activity Placeholder"}
        </h4>
        <p className="text-sm leading-7 text-muted">{profile.latestActivityPlaceholder}</p>
        {profile.citationSnapshot ? (
          <div className="space-y-4">
            <p className="text-xs font-medium text-muted">
              Source: Google Scholar · Snapshot: {profile.citationSnapshot.snapshotDate}
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              {citationMetrics.map(({ label, values }) => (
                <div key={label} className="rounded-xl border border-border/70 bg-surface/60 p-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">{label}</p>
                  <p className="mt-2 text-sm text-foreground">
                    All: {values.all} · Since 2021: {values.since2021}
                  </p>
                </div>
              ))}
            </div>
            <div
              className="space-y-2 rounded-xl border border-border/70 bg-surface/60 p-3"
              role="img"
              aria-label={`Google Scholar yearly citation graph snapshot: ${profile.citationSnapshot.yearlyCitations.map(({ year, count }) => `${year}: ${count}`).join(", ")}`}
            >
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">Citations by year (visible profile graph)</p>
              {profile.citationSnapshot.yearlyCitations.map(({ year, count }) => (
                <div key={year} className="grid grid-cols-[3rem_1fr_2rem] items-center gap-2 text-xs text-muted">
                  <span>{year}</span>
                  <div className="h-2 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${(count / maxCitationCount) * 100}%` }} />
                  </div>
                  <span className="text-right">{count}</span>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <a
        href={profile.profileUrl}
        target="_blank"
        rel="noreferrer"
        className="inline-flex rounded-full border border-border/80 bg-white/5 px-4 py-2 text-sm font-medium text-foreground transition hover:border-primary/40 hover:bg-white/10"
      >
        Visit Profile
      </a>

      <div className="grid gap-3 lg:grid-cols-2">
        <OpenScienceArtifactList
          title="Cross-linked Publications"
          items={profile.relatedPublications}
          emptyLabel="No linked publications for this profile yet."
        />
        <OpenScienceArtifactList
          title="Cross-linked Datasets"
          items={profile.relatedDatasets}
          emptyLabel="No linked datasets for this profile yet."
        />
      </div>
    </Card>
  );
}
