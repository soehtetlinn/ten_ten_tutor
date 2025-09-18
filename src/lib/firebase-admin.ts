// src/lib/firebase-admin.ts
import { initializeApp, getApps, App, cert } from 'firebase-admin/app';

const getSafePrivateKey = () => {
    const key = process.env.FIREBASE_PRIVATE_KEY;
    if (!key) {
        throw new Error("FIREBASE_PRIVATE_KEY environment variable is not set.");
    }
    return key.replace(/\\n/g, '\n');
};

const serviceAccount = {
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: getSafePrivateKey(),
};

let adminApp: App;
const appName = 'firebase-admin-app';

if (!getApps().some(app => app.name === appName)) {
  if (!serviceAccount.projectId || !serviceAccount.clientEmail || !serviceAccount.privateKey) {
      throw new Error("Firebase Admin SDK service account credentials are not fully set in environment variables.");
  }
  adminApp = initializeApp({
    credential: cert(serviceAccount as any)
  }, appName);
} else {
  adminApp = getApps().find(app => app.name === appName)!;
}

export { adminApp };
