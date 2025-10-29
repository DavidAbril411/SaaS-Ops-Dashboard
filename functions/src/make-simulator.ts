import { IncomingPayload } from "./types";

const randomItem = <T>(items: readonly T[]): T =>
    items[Math.floor(Math.random() * items.length)];

const randomNumber = (min: number, max: number, decimals = 2) => {
    const factor = 10 ** decimals;
    return Math.round((Math.random() * (max - min) + min) * factor) / factor;
};

const nowIso = () => new Date().toISOString();

const randomSale = (): IncomingPayload => ({
    type: "sale",
    amount: randomNumber(90, 1200),
    currency: "USD",
    timestamp: nowIso(),
});

const randomTicket = (): IncomingPayload => ({
    type: "ticket",
    status: randomItem(["open", "pending", "resolved", "closed"]),
    responseTimeMinutes: randomNumber(5, 240, 0),
    priority: randomItem(["low", "medium", "high", "urgent"]),
    createdAt: nowIso(),
});

const randomInvoice = (): IncomingPayload => {
    const dueOffsetDays = randomItem([-10, -3, 0, 5, 14]);
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + dueOffsetDays);

    const statusOptions: ReadonlyArray<"pending" | "paid" | "overdue"> =
        dueOffsetDays < 0 ? ["overdue", "pending"] : ["pending", "paid"];

    return {
        type: "invoice",
        amount: randomNumber(150, 3000),
        status: randomItem(statusOptions),
        issuedAt: nowIso(),
        dueDate: dueDate.toISOString(),
    } satisfies IncomingPayload;
};

export const generateRandomPayload = (): IncomingPayload => {
    const types = [randomSale, randomTicket, randomInvoice];
    return randomItem(types)();
};
