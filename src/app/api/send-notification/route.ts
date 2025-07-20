// src/app/api/send-notification/route.ts
import { NextResponse } from 'next/server';
import { initializeApp, getApps, App, cert } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';
import { getFirestore } from 'firebase-admin/firestore';
import serviceAccount from '@/config/serviceAccountKey.json';

// Cast the imported JSON to the correct type for the `cert` function.
const serviceAccountCert = {
  projectId: serviceAccount.project_id,
  privateKey: serviceAccount.private_key,
  clientEmail: serviceAccount.client_email,
}

let adminApp: App;
if (!getApps().length) {
  adminApp = initializeApp({
    credential: cert(serviceAccountCert),
  });
} else {
  adminApp = getApps()[0];
}


const db = getFirestore(adminApp);

export async function POST(request: Request) {
  try {
    const { fcmToken, title, body } = await request.json();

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
          // This link will be opened when the user clicks the notification.
          link: `${new URL(request.url).origin}/notifications`,
        },
      },
    };

    const response = await getMessaging().send(message);
    console.log('Successfully sent message:', response);

    return NextResponse.json({ success: true, messageId: response });

  } catch (error: any) {
    console.error('Error sending message:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// A simple GET route to test if the endpoint is up
export async function GET() {
    return NextResponse.json({ message: "Notification API is running. Use POST to send a notification."});
}
