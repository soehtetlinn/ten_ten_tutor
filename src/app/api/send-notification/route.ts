// src/app/api/send-notification/route.ts
import { NextResponse } from 'next/server';
import { initializeApp, getApps, App, cert } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';
import { serviceAccount } from '@/lib/firebase-admin-credentials';

// Initialize app lazily
function getAdminApp(): App {
  if (getApps().length > 0) {
    return getApps()[0];
  }

  // Use the imported service account credentials
  return initializeApp({
    credential: cert(serviceAccount),
  });
}

export async function POST(request: Request) {
  try {
    // Ensure the serviceAccount object is not a placeholder
    if (serviceAccount.project_id === "your-project-id") {
       return NextResponse.json({ success: false, error: 'Firebase Admin credentials are not configured. Please update src/lib/firebase-admin-credentials.ts.' }, { status: 500 });
    }

    const adminApp = getAdminApp();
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
    // Check for a specific authentication error
    if (error.code === 'auth/invalid-credential' || error.message.includes('credential')) {
       return NextResponse.json({ success: false, error: 'Firebase Admin authentication failed. Please check your service account credentials in src/lib/firebase-admin-credentials.ts.' }, { status: 500 });
    }
    const errorMessage = error.message || "An unknown error occurred";
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}

export async function GET() {
    return NextResponse.json({ message: "Notification API is running. Use POST to send a notification."});
}
