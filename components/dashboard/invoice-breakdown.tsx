import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { MetricsApiResponse } from "@/lib/metrics";

interface InvoiceBreakdownProps {
  metrics: MetricsApiResponse;
}

const statusLabels: Record<string, string> = {
  paid: "Paid",
  pending: "Pending",
  overdue: "Overdue",
};

export const InvoiceBreakdown = ({ metrics }: InvoiceBreakdownProps) => {
  const totalInvoices = metrics.invoiceBreakdown.reduce(
    (total, item) => total + item.count,
    0
  );

  return (
    <Card className="border-muted">
      <CardHeader>
        <CardTitle className="text-base font-semibold">
          Invoice Status
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {metrics.invoiceBreakdown.map((item) => {
          const label = statusLabels[item.status] ?? item.status;
          const percentage =
            totalInvoices === 0
              ? 0
              : Math.round((item.count / totalInvoices) * 100);

          return (
            <div key={item.status} className="space-y-2">
              <div className="flex items-center justify-between text-sm font-medium">
                <span>{label}</span>
                <span className="text-muted-foreground">{percentage}%</span>
              </div>
              <Progress value={percentage} className="h-2" />
            </div>
          );
        })}
        {metrics.invoiceBreakdown.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No invoices recorded yet.
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
};
