import { Firestore } from "firebase-admin/firestore";
import {
    InvoiceRecord,
    METRICS_COLLECTION,
    METRICS_DOC_ID,
    MetricsDocument,
    SaleRecord,
    TicketRecord,
} from "./types";

const defaultMetrics = (): MetricsDocument => ({
    totalRevenue: 0,
    avgResponseTime: 0,
    activeTickets: 0,
    overdueInvoices: 0,
    totalTickets: 0,
    totalResponseTime: 0,
    revenueByDay: {},
    ticketsByDay: {},
    invoiceStatusCounts: {},
    updatedAt: new Date().toISOString(),
});

const getDateKey = (isoDate: string) => isoDate.split("T")[0];

const ensureMetricsDocument = async (
    db: Firestore,
): Promise<MetricsDocument> => {
    const ref = db.collection(METRICS_COLLECTION).doc(METRICS_DOC_ID);
    const snap = await ref.get();

    if (!snap.exists) {
        const metrics = defaultMetrics();
        await ref.set(metrics);
        return metrics;
    }

    const data = snap.data() as Partial<MetricsDocument>;
    const base = defaultMetrics();
    return {
        ...base,
        ...data,
        revenueByDay: { ...base.revenueByDay, ...data.revenueByDay },
        ticketsByDay: { ...base.ticketsByDay, ...data.ticketsByDay },
        invoiceStatusCounts: {
            ...base.invoiceStatusCounts,
            ...data.invoiceStatusCounts,
        },
    };
};

const persistMetrics = async (db: Firestore, metrics: MetricsDocument) => {
    const ref = db.collection(METRICS_COLLECTION).doc(METRICS_DOC_ID);
    metrics.updatedAt = new Date().toISOString();
    await ref.set(metrics, { merge: true });
};

const updateSaleMetrics = async (db: Firestore, sale: SaleRecord) => {
    const metrics = await ensureMetricsDocument(db);
    metrics.totalRevenue = round(metrics.totalRevenue + sale.amount);

    const dateKey = getDateKey(sale.timestamp);
    metrics.revenueByDay[dateKey] = round(
        (metrics.revenueByDay[dateKey] ?? 0) + sale.amount,
    );

    await persistMetrics(db, metrics);
};

const updateTicketMetrics = async (db: Firestore, ticket: TicketRecord) => {
    const metrics = await ensureMetricsDocument(db);
    metrics.totalTickets += 1;
    metrics.totalResponseTime = round(
        metrics.totalResponseTime + ticket.responseTimeMinutes,
    );
    metrics.avgResponseTime = metrics.totalTickets === 0
        ? 0
        : round(metrics.totalResponseTime / metrics.totalTickets);

    if (ticket.status === "open" || ticket.status === "pending") {
        metrics.activeTickets += 1;
    }

    const dateKey = getDateKey(ticket.createdAt);
    metrics.ticketsByDay[dateKey] = (metrics.ticketsByDay[dateKey] ?? 0) + 1;

    await persistMetrics(db, metrics);
};

const updateInvoiceMetrics = async (db: Firestore, invoice: InvoiceRecord) => {
    const metrics = await ensureMetricsDocument(db);

    const dueTime = new Date(invoice.dueDate).getTime();
    const isOverdue = dueTime < Date.now() && invoice.status !== "paid";

    const effectiveStatus = invoice.status === "paid"
        ? "paid"
        : isOverdue || invoice.status === "overdue"
        ? "overdue"
        : "pending";

    metrics.invoiceStatusCounts[effectiveStatus] =
        (metrics.invoiceStatusCounts[effectiveStatus] ?? 0) + 1;

    if (effectiveStatus === "overdue") {
        metrics.overdueInvoices += 1;
    }

    await persistMetrics(db, metrics);
};

const round = (value: number) =>
    Math.round((value + Number.EPSILON) * 100) / 100;

export const updateMetrics = async (
    db: Firestore,
    payload: SaleRecord | TicketRecord | InvoiceRecord,
) => {
    switch (payload.type) {
        case "sale":
            await updateSaleMetrics(db, payload);
            break;
        case "ticket":
            await updateTicketMetrics(db, payload);
            break;
        case "invoice":
            await updateInvoiceMetrics(db, payload);
            break;
        default:
            throw new Error(
                `Unsupported record type ${(payload as { type: string }).type}`,
            );
    }
};

export const getMetricsSnapshot = async (
    db: Firestore,
): Promise<MetricsDocument> => {
    const metrics = await ensureMetricsDocument(db);
    return metrics;
};
