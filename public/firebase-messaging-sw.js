// /public/firebase-messaging-sw.js

// Must be outside of any function
importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-messaging-compat.js');

// Initialize the Firebase app in the service worker with your project config
const firebaseConfig = {
  apiKey: "AIzaSyClmL7SJn-45MlblTXIE8MwyL2nGpBE6Rk",
  authDomain: "ten-ten-tutor.firebaseapp.com",
  projectId: "ten-ten-tutor",
  storageBucket: "ten-ten-tutor.firebasestorage.app",
  messagingSenderId: "743694675635",
  appId: "1:743694675635:web:8bbd5750751819f3ab0ac6"
};

firebase.initializeApp(firebaseConfig);

// Retrieve an instance of Firebase Messaging so that it can handle background messages.
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/icon-192x192.png' // Optional: a default icon for your notifications
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
