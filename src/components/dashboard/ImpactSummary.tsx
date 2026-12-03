import Card from "@/components/ui/Card";
import type { DashboardMetric } from "@/data/dashboardMetrics";

type ImpactSummaryProps = {
  metrics: readonly DashboardMetric[];
};

export default function ImpactSummary({ metrics }: ImpactSummaryProps) {
  const reportedIndicators = metrics.filter((metric) => metric.value !== null).length;
  const unavailableIndicators = metrics.length - reportedIndicators;

  return (
    <Card className="space-y-5 rounded-3xl border-border/70 bg-gradient-to-b from-surface/80 to-surface/50 p-6 sm:p-7">
      <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Executive Impact Summary</h2>
      <p className="text-sm leading-7 text-muted sm:text-base">
        Current source-reported values are available for {reportedIndicators} of {metrics.length} indicators. Unavailable values are labeled individually; unlike measures are not combined into a synthetic total.
      </p>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-border/70 bg-surface/60 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Metric Indicators</p>
          <p className="mt-2 font-display text-2xl font-semibold tracking-tight text-foreground">{metrics.length}</p>
        </div>
        <div className="rounded-2xl border border-border/70 bg-surface/60 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Values Available</p>
          <p className="mt-2 font-display text-2xl font-semibold tracking-tight text-foreground">{reportedIndicators}</p>
        </div>
        <div className="rounded-2xl border border-border/70 bg-surface/60 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Unavailable</p>
          <p className="mt-2 font-display text-2xl font-semibold tracking-tight text-foreground">{unavailableIndicators}</p>
        </div>
      </div>
    </Card>
  );
}
