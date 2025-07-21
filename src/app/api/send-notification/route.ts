// src/app/api/send-notification/route.ts
import { NextResponse } from 'next/server';
import { initializeApp, getApps, App, cert } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';
import { SecretManagerServiceClient } from '@google-cloud/secret-manager';

const secretManagerClient = new SecretManagerServiceClient();

async function getServiceAccount() {
  // IMPORTANT: Replace 'your-project-id' with your actual Google Cloud Project ID if it's not set as an env var.
  // You can find this in your Firebase project settings.
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

  if (!projectId) {
    throw new Error('NEXT_PUBLIC_FIREBASE_PROJECT_ID environment variable is not set.');
  }

  const secretName = `projects/${projectId}/secrets/FIREBASE_ADMIN_SDK_CONFIG/versions/latest`;
  
  try {
    const [version] = await secretManagerClient.accessSecretVersion({
      name: secretName,
    });
    const payload = version.payload?.data?.toString('utf8');
    if (!payload) {
      throw new Error('Secret payload is empty');
    }
    return JSON.parse(payload);
  } catch (error) {
    console.error('Failed to access secret from Secret Manager:', error);
    // In a real production environment, you might want to throw the error
    // to prevent the app from starting without credentials.
    // For this context, we return null and let the API route handle the failure.
    return null;
  }
}

// Initialize app lazily
let adminApp: App;
async function getAdminApp(): Promise<App | null> {
  // Use a unique name for the admin app to avoid conflicts.
  const appName = 'firebase-admin-app-notifications';
  
  const existingApp = getApps().find(app => app.name === appName);
  if (existingApp) {
    return existingApp;
  }
  
  const serviceAccount = await getServiceAccount();
  if (!serviceAccount) {
    console.error("Could not retrieve service account from Secret Manager.");
    return null;
  }

  // Initialize the app with the fetched credentials
  adminApp = initializeApp({
    credential: cert(serviceAccount),
  }, appName); 
  return adminApp;
}

export async function POST(request: Request) {
  try {
    const adminApp = await getAdminApp(); 
    if (!adminApp) {
        return NextResponse.json({ success: false, error: 'Firebase Admin initialization failed. Could not retrieve credentials from Secret Manager.' }, { status: 500 });
    }
    
    const { fcmToken, title, body, link } = await request.json();

    if (!fcmToken) {
      return NextResponse.json({ success: false, error: 'No FCM token provided.' }, { status: 400 });
    }

    const message = {
      notification: {
        title: title || 'Test Notification',
        body: body || 'This is a test notification from Ten-Ten Tutor!',
      },
      token: fcmToken,
      webpush: {
        fcmOptions: {
          link: `${new URL(request.url).origin}${link || '/notifications'}`,
        },
      },
    };

    const response = await getMessaging(adminApp).send(message);
    console.log('Successfully sent message:', response);

    return NextResponse.json({ success: true, messageId: response });

  } catch (error: any) {
    console.error('Error sending message:', error);
    const errorMessage = error.message || "An unknown error occurred";
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}

export async function GET() {
    return NextResponse.json({ message: "Notification API is running. Use POST to send a notification."});
}
