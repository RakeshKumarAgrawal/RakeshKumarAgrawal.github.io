import DashboardCard from "@/components/executive-dashboard/DashboardCard";
import Card from "@/components/ui/Card";
import type { DashboardLinkedCard } from "@/data/executiveDashboard";
import { googleScholarCitationSnapshot } from "@/data/scholarlyProfiles";

type ResearchImpactProps = {
  cards: DashboardLinkedCard[];
};

export default function ResearchImpact({ cards }: ResearchImpactProps) {
  const metricRows = [
    { label: "Citations", values: googleScholarCitationSnapshot.metrics.citations },
    { label: "h-index", values: googleScholarCitationSnapshot.metrics.hIndex },
    { label: "i10-index", values: googleScholarCitationSnapshot.metrics.i10Index },
  ];

  return (
    <div className="space-y-4">
      <Card className="space-y-4 p-5 sm:p-6">
        <div>
          <h3 className="font-display text-xl font-semibold tracking-tight text-foreground">Google Scholar Metrics</h3>
          <p className="text-xs text-muted">Snapshot: {googleScholarCitationSnapshot.snapshotDate} · Values are not live-synchronized.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {metricRows.map((item) => (
            <div key={item.label} className="space-y-2 rounded-2xl border border-border/70 bg-white/5 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">{item.label}</p>
              <p className="text-sm text-foreground">All: {item.values.all} · Since 2021: {item.values.since2021}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <DashboardCard key={card.id} title={card.title} description={card.description} href={card.href} chips={card.chips} />
        ))}
      </div>
    </div>
  );
}
