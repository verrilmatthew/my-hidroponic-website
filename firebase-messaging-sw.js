importScripts('https://www.gstatic.com/firebasejs/8.10.0/firebase-app.js');
importScripts('https://www.gstatic.com/firebasejs/8.10.0/firebase-messaging.js');

// Inisialisasi Firebase
firebase.initializeApp({
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_AUTH_DOMAIN",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_STORAGE_BUCKET",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
});

const messaging = firebase.messaging();

// Handler untuk pesan yang diterima saat aplikasi di background
messaging.onBackgroundMessage((payload) => {
    console.log('Received background message:', payload);

    const notificationTitle = payload.notification.title;
    const notificationOptions = {
        body: payload.notification.body,
        icon: '/images/logo.png',
        badge: '/images/badge.png',
        data: payload.data,
        actions: [
            {
                action: 'open',
                title: 'Buka'
            }
        ]
    };

    return self.registration.showNotification(notificationTitle, notificationOptions);
});

// Handler untuk klik notifikasi
self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    if (event.action === 'open') {
        const url = event.notification.data.url;
        event.waitUntil(
            clients.openWindow(url)
        );
    }
}); 