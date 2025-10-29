import { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  title: string;
  value: string;
  icon: ReactNode;
  helper?: string;
  trend?: {
    label: string;
    positive?: boolean;
  };
  className?: string;
}

export const MetricCard = ({
  title,
  value,
  helper,
  icon,
  trend,
  className,
}: MetricCardProps) => (
  <Card className={cn("border-muted", className)}>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium text-muted-foreground">
        {title}
      </CardTitle>
      <span className="text-muted-foreground">{icon}</span>
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-semibold tracking-tight">{value}</div>
      {trend ? (
        <p
          className={cn(
            "text-xs font-medium",
            trend.positive ? "text-emerald-500" : "text-amber-500"
          )}
        >
          {trend.label}
        </p>
      ) : null}
      {helper ? (
        <p className="text-xs text-muted-foreground mt-1">{helper}</p>
      ) : null}
    </CardContent>
  </Card>
);
