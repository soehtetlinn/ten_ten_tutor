// src/lib/firebase-admin.ts
import { initializeApp, getApps, App, cert, ServiceAccount } from 'firebase-admin/app';

// This function safely constructs the service account credentials from environment variables.
function getServiceAccount(): ServiceAccount {
    if (!process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_CLIENT_EMAIL || !process.env.FIREBASE_PRIVATE_KEY) {
        throw new Error('Firebase Admin SDK environment variables are not set.');
    }
    
    return {
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        // The private key from the environment variable needs its newlines restored.
        privateKey: (process.env.FIREBASE_PRIVATE_KEY).replace(/\\n/g, '\n'),
    };
}

let adminApp: App;
const appName = 'firebase-admin-app';

// This function provides the initialized Firebase Admin App instance.
// It ensures the app is only initialized once.
export async function getAdminApp(): Promise<App> {
    if (getApps().some(app => app.name === appName)) {
        return getApps().find(app => app.name === appName)!;
    }

    try {
        const serviceAccount = getServiceAccount();
        adminApp = initializeApp({
            credential: cert(serviceAccount)
        }, appName);
        return adminApp;
    } catch (error) {
        console.error("Failed to initialize Firebase Admin SDK:", error);
        // This will prevent the application from starting if the configuration is incorrect.
        throw new Error("Could not initialize Firebase Admin SDK. Please check server environment variables.");
    }
}
