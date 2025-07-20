// src/app/api/send-notification/route.ts
import { NextResponse } from 'next/server';
import { initializeApp, getApps, App, cert, ServiceAccount } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';

// This function will now assemble the credentials from environment variables
function getServiceAccountCredentials(): ServiceAccount {
    if (
        !process.env.FIREBASE_PROJECT_ID ||
        !process.env.FIREBASE_PRIVATE_KEY ||
        !process.env.FIREBASE_CLIENT_EMAIL
    ) {
        throw new Error("Firebase admin credentials are not set in environment variables.");
    }
    
    // The key here is to replace the `\\n` placeholder from the .env file with actual newlines
    const privateKey = process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n');

    return {
        projectId: process.env.FIREBASE_PROJECT_ID,
        privateKey: privateKey,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    };
}


// Initialize app lazily
function getAdminApp(): App {
  if (getApps().length > 0) {
    return getApps()[0];
  }

  // Assemble credentials at runtime
  const serviceAccountCert = getServiceAccountCredentials();

  return initializeApp({
    credential: cert(serviceAccountCert),
  });
}

export async function POST(request: Request) {
  try {
    const adminApp = getAdminApp(); // Initialize only when the API is called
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
          // This link will be opened when the user clicks the notification.
          link: `${new URL(request.url).origin}${link || '/notifications'}`,
        },
      },
    };

    const response = await getMessaging(adminApp).send(message);
    console.log('Successfully sent message:', response);

    return NextResponse.json({ success: true, messageId: response });

  } catch (error: any) {
    console.error('Error sending message:', error);
    // Provide a more specific error message if available
    const errorMessage = error.errorInfo ? error.errorInfo.message : error.message;
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}

// A simple GET route to test if the endpoint is up
export async function GET() {
    return NextResponse.json({ message: "Notification API is running. Use POST to send a notification."});
}
