// /public/firebase-messaging-sw.js
// This file needs to be in the public directory

// IMPORTANT: Import the Firebase scripts before you use them
importScripts("https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js");

// ** ACTION REQUIRED **
// You must replace these values with your project's own configuration.
// Get this from your Firebase project settings (the gear icon -> Project settings -> General tab -> Your apps -> Web app).
const firebaseConfig = {
    apiKey: "AIzaSyClmL7SJn-45MlblTXIE8MwyL2nGpBE6Rk",
    authDomain: "ten-ten-tutor.firebaseapp.com",
    projectId: "ten-ten-tutor",
    storageBucket: "ten-ten-tutor.firebasestorage.app",
    messagingSenderId: "743694675635",
    appId: "1:743694675635:web:8bbd5750751819f3ab0ac6",
};


// Initialize the Firebase app in the service worker with the configuration
firebase.initializeApp(firebaseConfig);

// Retrieve an instance of Firebase Messaging so that it can handle background messages.
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log(
    "[firebase-messaging-sw.js] Received background message ",
    payload
  );
  
  // Customize notification here
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: "/icon-192x192.png", // Make sure you have an icon file here
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
