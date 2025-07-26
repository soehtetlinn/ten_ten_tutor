// src/app/api/send-notification/route.ts
import { NextResponse } from 'next/server';
import type { App } from 'firebase-admin/app';
import type { Messaging } from 'firebase-admin/messaging';

async function getAdminInstances(): Promise<{ adminApp: App; messaging: Messaging }> {
    const { getAdminApp, getAdminMessaging } = await import('@/lib/firebaseAdmin');
    const adminApp = getAdminApp();
    const messaging = getAdminMessaging(adminApp);
    return { adminApp, messaging };
}

export async function POST(request: Request) {
  try {
    const { messaging } = await getAdminInstances();
    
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

    const response = await messaging.send(message);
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
