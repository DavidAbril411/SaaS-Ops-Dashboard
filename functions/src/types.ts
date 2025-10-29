import { z } from "zod";

export const saleRecordSchema = z.object({
    type: z.literal("sale"),
    id: z.string().optional(),
    amount: z.number().nonnegative(),
    currency: z.string().default("USD"),
    timestamp: z.string().datetime({ message: "timestamp must be ISO 8601" }),
});

export const ticketRecordSchema = z.object({
    type: z.literal("ticket"),
    id: z.string().optional(),
    status: z.enum(["open", "pending", "resolved", "closed"]).default("open"),
    responseTimeMinutes: z.number().nonnegative(),
    priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
    createdAt: z.string().datetime({ message: "createdAt must be ISO 8601" }),
});

export const invoiceRecordSchema = z.object({
    type: z.literal("invoice"),
    id: z.string().optional(),
    amount: z.number().nonnegative(),
    status: z.enum(["paid", "pending", "overdue"]).default("pending"),
    dueDate: z.string().datetime({ message: "dueDate must be ISO 8601" }),
    issuedAt: z.string().datetime({ message: "issuedAt must be ISO 8601" }),
});

export const incomingPayloadSchema = z.discriminatedUnion("type", [
    saleRecordSchema,
    ticketRecordSchema,
    invoiceRecordSchema,
]);

export type SaleRecord = z.infer<typeof saleRecordSchema>;
export type TicketRecord = z.infer<typeof ticketRecordSchema>;
export type InvoiceRecord = z.infer<typeof invoiceRecordSchema>;
export type IncomingPayload = z.infer<typeof incomingPayloadSchema>;

export interface MetricsDocument {
    totalRevenue: number;
    avgResponseTime: number;
    activeTickets: number;
    overdueInvoices: number;
    totalTickets: number;
    totalResponseTime: number;
    revenueByDay: Record<string, number>;
    ticketsByDay: Record<string, number>;
    invoiceStatusCounts: Record<string, number>;
    updatedAt: string;
}

export const METRICS_DOC_ID = "summary";
export const METRICS_COLLECTION = "metrics";
