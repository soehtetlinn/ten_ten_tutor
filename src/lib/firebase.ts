
// src/lib/firebase.ts
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getMessaging, isSupported } from "firebase/messaging";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Initialize Firebase
let app;
if (!getApps().length) {
    if (!firebaseConfig.apiKey || firebaseConfig.apiKey.includes("your-api-key")) {
       throw new Error("Firebase API Key (NEXT_PUBLIC_FIREBASE_API_KEY) is not set. Please update your .env.local file with the correct Firebase configuration.");
    }
    app = initializeApp(firebaseConfig);
} else {
    app = getApp();
}

const db = getFirestore(app);
const auth = getAuth(app);
const messaging = (async () => {
    if (typeof window !== 'undefined' && await isSupported()) {
        const messagingInstance = getMessaging(app);
        return messagingInstance;
    }
    return null;
})();


export { app, db, auth, messaging };
