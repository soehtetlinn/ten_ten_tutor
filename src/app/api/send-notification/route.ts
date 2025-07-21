// src/app/api/send-notification/route.ts
import { NextResponse } from 'next/server';
import { initializeApp, getApps, App, cert } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';
import { serviceAccount } from '@/lib/firebase-admin-credentials';

// Initialize app lazily
let adminApp: App;
function getAdminApp(): App {
  if (getApps().length > 0) {
    const existingApp = getApps().find(app => app.name === 'firebase-admin-app');
    if (existingApp) return existingApp;
  }
  
  // Reconstruct the private key from the single-line content
  const privateKey = `-----BEGIN PRIVATE KEY-----\n${serviceAccount.private_key_content}\n-----END PRIVATE KEY-----\n`;

  const credentials = {
    ...serviceAccount,
    private_key: privateKey,
  };

  // Initialize the app with the reconstructed credentials
  adminApp = initializeApp({
    credential: cert(credentials),
  }, 'firebase-admin-app'); // Give the admin app a unique name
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
    // Provide a more specific error message if it's a known credentials issue
    if (error.code === 'app/invalid-credential' || (error.message && error.message.includes('private key'))) {
        return NextResponse.json({ success: false, error: `Firebase Admin credentials error: ${error.message}` }, { status: 500 });
    }
    const errorMessage = error.message || "An unknown error occurred";
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}

export async function GET() {
    return NextResponse.json({ message: "Notification API is running. Use POST to send a notification."});
}
