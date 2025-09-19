// src/lib/firebase-admin.ts
import { initializeApp, getApps, App, cert, ServiceAccount } from 'firebase-admin/app';
import { SecretManagerServiceClient } from '@google-cloud/secret-manager';

// This function fetches the latest version of a secret from Secret Manager.
async function getSecret(name: string): Promise<string> {
    if (!process.env.FIREBASE_PROJECT_ID) {
        throw new Error('FIREBASE_PROJECT_ID environment variable is not set.');
    }
    const client = new SecretManagerServiceClient();
    const [version] = await client.accessSecretVersion({
        name: `projects/${process.env.FIREBASE_PROJECT_ID}/secrets/${name}/versions/latest`,
    });

    const payload = version.payload?.data?.toString();
    if (!payload) {
        throw new Error(`Secret ${name} payload is empty.`);
    }
    return payload;
}

async function getServiceAccount(): Promise<ServiceAccount> {
    // We will fetch each part of the service account from a different secret.
    // This is more secure than storing the whole JSON file as one secret.
    const projectId = await getSecret('FIREBASE_PROJECT_ID');
    const clientEmail = await getSecret('FIREBASE_CLIENT_EMAIL');
    const privateKey = (await getSecret('FIREBASE_PRIVATE_KEY')).replace(/\\n/g, '\n');

    return {
        projectId,
        clientEmail,
        privateKey,
    };
}

let adminApp: App;
const appName = 'firebase-admin-app';

// Check if the app is already initialized to avoid errors in hot-reloading environments
if (!getApps().some(app => app.name === appName)) {
  // Use a promise to handle the async nature of fetching secrets
  const serviceAccountPromise = getServiceAccount();
  
  serviceAccountPromise.then(serviceAccount => {
    adminApp = initializeApp({
        credential: cert(serviceAccount)
    }, appName);
  }).catch(error => {
    console.error("Failed to initialize Firebase Admin SDK:", error);
    // In a real app, you might want to handle this more gracefully.
    // For now, we'll log the error. The app will likely fail to start correctly.
  });

} else {
  adminApp = getApps().find(app => app.name === appName)!;
}

// Due to the async initialization, we export a promise that resolves to the app.
// This ensures that any code using adminApp waits for initialization to complete.
const getAdminApp = async (): Promise<App> => {
    if (adminApp) return adminApp;
    
    // If adminApp is not yet initialized, wait for the promise to resolve
    const serviceAccount = await getServiceAccount();
    if (!getApps().some(app => app.name === appName)) {
        adminApp = initializeApp({
            credential: cert(serviceAccount)
        }, appName);
    } else {
        adminApp = getApps().find(app => app.name === appName)!;
    }
    return adminApp;
}


export { getAdminApp };
