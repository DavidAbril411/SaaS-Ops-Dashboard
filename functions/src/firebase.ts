import * as admin from "firebase-admin";

let app: admin.app.App | undefined;

const getPrivateKey = () => {
    const key = process.env.FIREBASE_PRIVATE_KEY;
    if (!key) {
        return undefined;
    }
    return key.replace(/\\n/g, "\n");
};

export const getFirebaseApp = (): admin.app.App => {
    if (app) {
        return app;
    }

    if (admin.apps.length) {
        const existing = admin.apps[0];
        if (existing) {
            app = existing;
            return app;
        }
    }

    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = getPrivateKey();

    if (projectId && clientEmail && privateKey) {
        app = admin.initializeApp({
            credential: admin.credential.cert({
                projectId,
                clientEmail,
                privateKey,
            }),
            databaseURL: process.env.FIREBASE_DATABASE_URL,
        });
        return app;
    }

    // Fallback to application default credentials (useful in Firebase hosted environment)
    app = admin.initializeApp();
    return app;
};

export const getFirestore = () => getFirebaseApp().firestore();
