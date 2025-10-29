import { DollarSign, Clock3, Ticket, AlertTriangle } from "lucide-react";
import { MetricCard } from "@/components/dashboard/metric-card";
import { MetricsApiResponse } from "@/lib/metrics";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    value
  );

export const MetricsSummary = ({
  metrics,
}: {
  metrics: MetricsApiResponse;
}) => (
  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <MetricCard
      title="Total Revenue"
      value={formatCurrency(metrics.totalRevenue)}
      icon={<DollarSign className="h-5 w-5" />}
      trend={{ label: "Updated live from Firestore", positive: true }}
    />
    <MetricCard
      title="Avg. Response Time"
      value={`${metrics.avgResponseTime.toFixed(1)} mins`}
      icon={<Clock3 className="h-5 w-5" />}
      helper="Time to first human response"
    />
    <MetricCard
      title="Active Tickets"
      value={metrics.activeTickets.toString()}
      icon={<Ticket className="h-5 w-5" />}
      helper="Tickets that still need attention"
    />
    <MetricCard
      title="Overdue Invoices"
      value={metrics.overdueInvoices.toString()}
      icon={<AlertTriangle className="h-5 w-5" />}
      trend={{
        label:
          metrics.overdueInvoices === 0
            ? "All caught up"
            : "Follow up required",
        positive: metrics.overdueInvoices === 0,
      }}
    />
  </div>
);
