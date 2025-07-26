// src/lib/firebaseAdmin.ts
import { initializeApp, getApps, App, cert, ServiceAccount } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';

const getSafePrivateKey = (): string => {
    const key = process.env.FIREBASE_PRIVATE_KEY;
    if (!key) {
        throw new Error("FIREBASE_PRIVATE_KEY environment variable is not set.");
    }
    // In many environments (like Vercel, Netlify, etc.), newline characters in env vars are escaped.
    // This line replaces the escaped `\\n` with actual newline characters `\n`.
    return key.replace(/\\n/g, '\n');
};

const getServiceAccount = (): ServiceAccount => {
    return {
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: getSafePrivateKey(),
    };
};

// Use a unique name for the admin app to avoid conflicts.
const appName = 'firebase-admin-app-notifications';

export function getAdminApp(): App {
  const existingApp = getApps().find(app => app.name === appName);
  if (existingApp) {
    return existingApp;
  }

  const serviceAccount = getServiceAccount();

  // Validate that all required service account properties are present
  if (!serviceAccount.projectId || !serviceAccount.clientEmail || !serviceAccount.privateKey) {
      throw new Error("Firebase Admin SDK service account credentials are not fully set in environment variables.");
  }
  
  // Initialize the app with the constructed credentials
  return initializeApp({
    credential: cert(serviceAccount),
  }, appName); 
}

export function getAdminMessaging(app: App) {
    return getMessaging(app);
}
