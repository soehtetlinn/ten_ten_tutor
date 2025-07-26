// src/app/api/send-notification/route.ts
import { NextResponse } from 'next/server';
import { initializeApp, getApps, App, cert } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';

// Initialize app lazily to avoid running it multiple times
function getAdminApp(): App {
  // Function to safely parse the private key from environment variables
  // This is now only called at runtime.
  const getSafePrivateKey = () => {
      const key = process.env.FIREBASE_PRIVATE_KEY;
      if (!key) {
          throw new Error("FIREBASE_PRIVATE_KEY environment variable is not set.");
      }
      // In many environments (like Vercel, Netlify, etc.), newline characters in env vars are escaped.
      // This line replaces the escaped `\\n` with actual newline characters `\n`.
      return key.replace(/\\n/g, '\n');
  }
  
  // Use a unique name for the admin app to avoid conflicts.
  const appName = 'firebase-admin-app-notifications-api';
  
  const existingApp = getApps().find(app => app.name === appName);
  if (existingApp) {
    return existingApp;
  }

  // Build the service account object from environment variables *inside* the function
  // This is the key fix to prevent this code from running at build time.
  const serviceAccount = {
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: getSafePrivateKey(),
  };


  // Validate that all required service account properties are present
  if (!serviceAccount.projectId || !serviceAccount.clientEmail || !serviceAccount.privateKey) {
      throw new Error("Firebase Admin SDK service account credentials are not fully set in environment variables.");
  }
  
  // Initialize the app with the constructed credentials
  return initializeApp({
    credential: cert(serviceAccount as any),
  }, appName); 
}

export async function POST(request: Request) {
  try {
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
    const errorMessage = error.message || "An unknown error occurred";
    return NextResponse.json({ success: false, error: errorMessage }, { status: 500 });
  }
}

export async function GET() {
    return NextResponse.json({ message: "Notification API is running. Use POST to send a notification."});
}
