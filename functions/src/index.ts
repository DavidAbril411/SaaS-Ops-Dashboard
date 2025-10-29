import "./load-env";
import * as functions from "firebase-functions/v1";
import { app, handleRecord } from "./app";
import { generateRandomPayload } from "./make-simulator";

const region = process.env.FIREBASE_FUNCTION_REGION ?? "us-central1";

export const api = functions
    .region(region)
    .https.onRequest(app);

export const simulateMake = functions
    .region(region)
    .pubsub.schedule("every 10 minutes")
    .timeZone("Etc/UTC")
    .onRun(async () => {
        const payload = generateRandomPayload();
        await handleRecord(payload);
    });
