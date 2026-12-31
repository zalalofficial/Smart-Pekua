
// =========================================
// SMART PEKUA - Firebase Push + Offline Cache
// একই Root Service Worker ব্যবহার করবে
// =========================================

importScripts("https://www.gstatic.com/firebasejs/12.16.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/12.16.0/firebase-messaging-compat.js");

firebase.initializeApp({
    apiKey: "AIzaSyCmt2XwFwU0ZQf55XFViIUCZVCjdY1yxcQ",
    authDomain: "smart-pekua-abb44.firebaseapp.com",
    projectId: "smart-pekua-abb44",
    storageBucket: "smart-pekua-abb44.firebasestorage.app",
    messagingSenderId: "605347445387",
    appId: "1:605347445387:web:016b6e99b6de8daa8e728e"
});

const fcmMessaging = firebase.messaging();


// =========================================
// NOTIFICATION URL তৈরি
// =========================================

function getNotificationTarget(data = {}) {

    const notificationId =
        typeof data.notificationId === "string"
            ? data.notificationId
            : "";

    if (
        notificationId &&
        /^[a-zA-Z0-9_-]{10,150}$/.test(notificationId)
    ) {
        return `/?notificationId=${encodeURIComponent(notificationId)}`;
    }

    return "/";
}


// =========================================
// BACKGROUND MESSAGE
// =========================================

fcmMessaging.onBackgroundMessage((payload) => {

    // Notification payload থাকলে Firebase নিজেই
    // notification দেখাবে। দ্বিতীয়টি তৈরি করবে না।
    if (payload.notification) return;

    const data = payload.data || {};

    const title = data.title || "Smart Pekua";

    const options = {
        body: data.body || "নতুন একটি আপডেট প্রকাশ হয়েছে।",
        icon: "/images/icon-192.png",
        badge: "/images/icon-192.png",
        data: {
            url: getNotificationTarget(data),
            notificationId: data.notificationId || ""
        }
    };

    return self.registration.showNotification(title, options);
});


// =========================================
// NOTIFICATION CLICK
// =========================================

self.addEventListener("notificationclick", (event) => {

    event.notification.close();

    const notificationData =
        event.notification?.data || {};

    const target =
        getNotificationTarget(notificationData);

    const targetUrl = new URL(target, self.location.origin).href;

    event.waitUntil(

        clients.matchAll({
            type: "window",
            includeUncontrolled: true
        }).then((clientList) => {

            for (const client of clientList) {

                if (
                    client.url.startsWith(self.location.origin) &&
                    "focus" in client
                ) {

                    if ("navigate" in client) {
                        return client.navigate(targetUrl)
                            .then(() => client.focus());
                    }

                    return client.focus();
                }
            }

            return clients.openWindow
                ? clients.openWindow(targetUrl)
                : undefined;

        })

    );
});


// =========================================
// SMART PEKUA OFFLINE CACHE
// =========================================

const CACHE_NAME = "smart-pekua-v8";

const OFFLINE_FILES = [
    "./",
    "./index.html",
    "./splash.html",
    "./manifest.json",

    // CSS
    "./css/style.css",
    "./css/animations.css",
    "./css/splash.css",

    // JavaScript
    "./js/theme.js",
    "./js/splash.js",
    "./js/script.js",
    "./js/push-notification.js",

    // Local Data
    "./data/ambulances.json",
    "./data/blood-donors.json",
    "./data/doctors.json",
    "./data/emergency.json",
    "./data/hospitals.json",

    // Main assets
    "./images/logo.png",
    "./images/icon-192.png",
    "./images/icon-512.png",

    // Font
    "./assets/fonts/AdorshoLipi.ttf"
];


// =========================================
// INSTALL
// =========================================

self.addEventListener("install", event => {

    event.waitUntil(

        caches.open(CACHE_NAME)

            .then(cache => {

                return Promise.all(

                    OFFLINE_FILES.map(file => {

                        return cache.add(file)
                            .catch(error => {

                                console.warn(
                                    "Cache করা যায়নি:",
                                    file,
                                    error
                                );

                            });

                    })

                );

            })

            .then(() => {

                return self.skipWaiting();

            })

    );

});


// =========================================
// ACTIVATE
// =========================================

self.addEventListener("activate", event => {

    event.waitUntil(

        caches.keys()

            .then(keys => {

                return Promise.all(

                    keys

                        .filter(key => key !== CACHE_NAME)

                        .map(key => caches.delete(key))

                );

            })

            .then(() => {

                return clients.claim();

            })

    );

});


// =========================================
// FETCH
// =========================================

self.addEventListener("fetch", event => {

    const request = event.request;

    // শুধু GET request handle করবে
    if (request.method !== "GET") {
        return;
    }

    const url = new URL(request.url);

    // External website / Firebase cache করবে না
    // Firebase SDK (version-সহ URL) অফলাইনের জন্য cache
    if (url.hostname === "www.gstatic.com" && url.pathname.startsWith("/firebasejs/")) {
        event.respondWith(
            caches.open(CACHE_NAME).then(async cache => {
                const saved = await cache.match(request);
                if (saved) return saved;
                const response = await fetch(request);
                if (response.ok) await cache.put(request, response.clone());
                return response;
            })
        );
        return;
    }

    if (url.origin !== self.location.origin) {
        return;
    }

    // আগে নেটওয়ার্ক থেকে নতুন ফাইল, ইন্টারনেট না থাকলে cache
    event.respondWith(
        fetch(request, { cache: "no-cache" })
            .then(response => {
                if (response.status === 200) {
                    const copy = response.clone();
                    event.waitUntil(
                        caches.open(CACHE_NAME).then(cache => cache.put(request, copy))
                    );
                }
                return response;
            })
            .catch(async () => {
                const cached = await caches.match(request);
                if (cached) return cached;
                if (request.destination === "document") {
                    return caches.match("./index.html");
                }
                return Response.error();
            })
    );
});
