import express from "express";
import cors from "cors";
import { getFirestore } from "./firebase";
import { IncomingPayload, incomingPayloadSchema } from "./types";
import { saveRecord } from "./record-service";
import { getMetricsSnapshot, updateMetrics } from "./metrics-service";
import { generateRandomPayload } from "./make-simulator";

const app = express();
app.use(cors());
app.use(express.json());

const db = getFirestore();

export const handleRecord = async (payload: IncomingPayload) => {
    await saveRecord(db, payload);
    await updateMetrics(db, payload);
};

app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
});

app.get("/api/metrics", async (_req, res) => {
    try {
        const metrics = await getMetricsSnapshot(db);

        const revenueTrend = Object.entries(metrics.revenueByDay)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([date, amount]) => ({ date, amount }));

        const ticketsTrend = Object.entries(metrics.ticketsByDay)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([date, count]) => ({ date, count }));

        const invoiceEntries = Object.entries(metrics.invoiceStatusCounts)
            .map(([status, count]) => ({ status, count }));

        const invoiceBreakdown = ["paid", "pending", "overdue"].map(
            (status) => {
                const match = invoiceEntries.find((entry) =>
                    entry.status === status
                );
                return {
                    status,
                    count: match?.count ?? 0,
                };
            },
        );

        res.json({
            totalRevenue: metrics.totalRevenue,
            avgResponseTime: metrics.avgResponseTime,
            activeTickets: metrics.activeTickets,
            overdueInvoices: metrics.overdueInvoices,
            revenueTrend,
            ticketsTrend,
            invoiceBreakdown,
            updatedAt: metrics.updatedAt,
        });
    } catch (error) {
        console.error("Failed to fetch metrics", error);
        res.status(500).json({ error: "Failed to fetch metrics" });
    }
});

app.post("/api/newRecord", async (req, res) => {
    try {
        const parsed = incomingPayloadSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({
                error: "Invalid payload",
                details: parsed.error.flatten(),
            });
            return;
        }

        await handleRecord(parsed.data);
        res.status(201).json({ status: "stored" });
    } catch (error) {
        console.error("Failed to process new record", error);
        res.status(500).json({ error: "Failed to process record" });
    }
});

app.post("/api/mock", async (_req, res) => {
    try {
        const payload = generateRandomPayload();
        await handleRecord(payload);
        res.json({ status: "mock-record-created", payload });
    } catch (error) {
        console.error("Failed to create mock record", error);
        res.status(500).json({ error: "Failed to create mock record" });
    }
});

export { app };
