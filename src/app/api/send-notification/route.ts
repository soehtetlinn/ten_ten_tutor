// src/app/api/send-notification/route.ts
import { NextResponse } from 'next/server';
import { initializeApp, getApps, App, cert } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';
import { getFirestore } from 'firebase-admin/firestore';

// IMPORTANT: To use this, you must create a service account for your Firebase project
// and set the environment variables.
// 1. Go to Firebase Console > Project Settings > Service accounts.
// 2. Click "Generate new private key" and save the JSON file securely.
// 3. Set the following environment variables in your .env.local file:
//    FIREBASE_PRIVATE_KEY: The "private_key" value from the JSON file (replace \n with \\n).
//    FIREBASE_CLIENT_EMAIL: The "client_email" value from the JSON file.

const serviceAccount = {
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
};

let adminApp: App;
if (!getApps().length) {
  adminApp = initializeApp({
    credential: cert(serviceAccount),
  });
} else {
  adminApp = getApps()[0];
}


const db = getFirestore(adminApp);

export async function POST(request: Request) {
  if (!process.env.FIREBASE_PRIVATE_KEY || !process.env.FIREBASE_CLIENT_EMAIL) {
    return NextResponse.json({ success: false, error: 'Firebase Admin SDK credentials are not set.' }, { status: 500 });
  }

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
