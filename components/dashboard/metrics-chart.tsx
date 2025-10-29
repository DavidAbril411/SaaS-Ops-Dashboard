"use client";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line } from "react-chartjs-2";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MetricsApiResponse } from "@/lib/metrics";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler
);

interface MetricsChartProps {
  metrics: MetricsApiResponse;
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    value
  );

export const MetricsChart = ({ metrics }: MetricsChartProps) => {
  const revenueLabels = metrics.revenueTrend.map((entry) => entry.date);
  const revenueData = metrics.revenueTrend.map((entry) => entry.amount);

  const ticketLabels = metrics.ticketsTrend.map((entry) => entry.date);
  const ticketData = metrics.ticketsTrend.map((entry) => entry.count);

  const datasets = [
    {
      label: "Revenue",
      data: revenueData,
      borderColor: "#6366F1",
      backgroundColor: "rgba(99, 102, 241, 0.2)",
      tension: 0.4,
      yAxisID: "y1",
      fill: true,
    },
    {
      label: "Tickets",
      data: ticketData,
      borderColor: "#22D3EE",
      backgroundColor: "rgba(34, 211, 238, 0.2)",
      tension: 0.4,
      yAxisID: "y2",
      fill: true,
    },
  ];

  const labels =
    revenueLabels.length >= ticketLabels.length ? revenueLabels : ticketLabels;

  return (
    <Card className="border-muted">
      <CardHeader>
        <CardTitle className="text-base font-semibold">
          Revenue vs. Ticket Volume
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Line
          data={{
            labels,
            datasets,
          }}
          options={{
            plugins: {
              tooltip: {
                callbacks: {
                  label: (context) => {
                    const value = context.parsed.y ?? 0;
                    return context.dataset.label === "Revenue"
                      ? `${context.dataset.label}: ${formatCurrency(value)}`
                      : `${context.dataset.label}: ${value}`;
                  },
                },
              },
            },
            interaction: {
              intersect: false,
              mode: "index",
            },
            scales: {
              y1: {
                type: "linear",
                position: "left",
                ticks: {
                  callback: (value) => formatCurrency(Number(value)),
                },
              },
              y2: {
                type: "linear",
                position: "right",
                grid: {
                  drawOnChartArea: false,
                },
                ticks: {
                  precision: 0,
                },
              },
            },
          }}
        />
      </CardContent>
    </Card>
  );
};
