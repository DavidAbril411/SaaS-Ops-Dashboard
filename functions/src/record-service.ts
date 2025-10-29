import { Firestore } from "firebase-admin/firestore";
import { InvoiceRecord, SaleRecord, TicketRecord } from "./types";

const collectionMap = {
    sale: "sales",
    ticket: "tickets",
    invoice: "invoices",
} as const;

export const saveRecord = async (
    db: Firestore,
    record: SaleRecord | TicketRecord | InvoiceRecord,
) => {
    const collectionName = collectionMap[record.type];
    const collection = db.collection(collectionName);

    const baseDocument = {
        ...record,
        receivedAt: new Date().toISOString(),
    };

    if (record.id) {
        await collection.doc(record.id).set(baseDocument, { merge: true });
        return;
    }

    await collection.add(baseDocument);
};
