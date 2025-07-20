// public/firebase-messaging-sw.js
self.importScripts('/firebase-config.js');

if (self.firebaseConfig) {
  self.importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
  self.importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

  firebase.initializeApp(self.firebaseConfig);

  if (firebase.messaging.isSupported()) {
    const messaging = firebase.messaging();
    console.log("Firebase aaging Service Worker is set up");

    messaging.onBackgroundMessage((payload) => {
      console.log(
        '[firebase-messaging-sw.js] Received background message ',
        payload
      );
      // Customize notification here
      const notificationTitle = payload.notification.title;
      const notificationOptions = {
        body: payload.notification.body,
        icon: '/icon-192x192.png'
      };

      self.registration.showNotification(notificationTitle,
        notificationOptions);
    });
  }
} else {
    console.error("Firebase config not found in firebase-config.js. Service worker not initialized.");
}
