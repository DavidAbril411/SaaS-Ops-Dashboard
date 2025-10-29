import "server-only";
import { getApiBaseUrl } from "./config";

export interface MetricsApiResponse {
    totalRevenue: number;
    avgResponseTime: number;
    activeTickets: number;
    overdueInvoices: number;
    revenueTrend: Array<{ date: string; amount: number }>;
    ticketsTrend: Array<{ date: string; count: number }>;
    invoiceBreakdown: Array<{ status: string; count: number }>;
    updatedAt: string;
}

export const fetchMetrics = async (): Promise<MetricsApiResponse> => {
    const baseUrl = getApiBaseUrl();
    const response = await fetch(`${baseUrl}/api/metrics`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
        },
        cache: "no-store",
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch metrics: ${response.statusText}`);
    }

    return response.json();
};
