import { Metadata } from "next";
import { fetchMetrics } from "@/lib/metrics";
import { MetricsSummary } from "@/components/dashboard/metrics-summary";
import { MetricsChart } from "@/components/dashboard/metrics-chart";
import { InvoiceBreakdown } from "@/components/dashboard/invoice-breakdown";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Operations Dashboard",
  description: "Real-time SaaS operations metrics",
};

const DashboardPage = async () => {
  const metrics = await fetchMetrics();

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">
          SaaS Operations Dashboard
        </h1>
        <p className="text-muted-foreground">
          Monitor sales, support, and billing performance with live metrics fed
          from Firestore.
        </p>
      </header>

      <MetricsSummary metrics={metrics} />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <MetricsChart metrics={metrics} />
        </div>
        <InvoiceBreakdown metrics={metrics} />
      </div>

      <Card className="border-muted">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Automation Simulator
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>
            A scheduled Firebase Function (`simulateMake`) pushes randomized
            sales, ticket, or invoice payloads every ten minutes. Use the
            `/api/mock` endpoint for manual triggers during demos.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardPage;
