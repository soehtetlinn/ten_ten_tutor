
// src/app/api/send-notification/route.ts
import { NextResponse } from 'next/server';
import { initializeApp, getApps, App, cert, type ServiceAccount } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';

// This function decodes the Base64 environment variable to get the credentials.
// This is the robust way to handle multi-line private keys in hosting environments.
function getServiceAccount(): ServiceAccount {
  const serviceAccountBase64 = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;

  if (!serviceAccountBase64) {
    throw new Error('Firebase service account credentials are not set in the environment variables.');
  }

  try {
    const decodedServiceAccount = Buffer.from(serviceAccountBase64, 'base64').toString('utf8');
    return JSON.parse(decodedServiceAccount);
  } catch (e: any) {
    throw new Error(`Failed to parse Firebase service account credentials: ${e.message}`);
  }
}

// Initialize app lazily
let adminApp: App;
function getAdminApp(): App {
  if (getApps().length > 0) {
    return getApps()[0];
  }
  
  const serviceAccount = getServiceAccount();

  adminApp = initializeApp({
    credential: cert(serviceAccount),
  });
  return adminApp;
}

export async function POST(request: Request) {
  try {
    getAdminApp(); // Ensure app is initialized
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
