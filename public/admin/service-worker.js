// =========================================
// SMART PEKUA ADMIN
// Service Worker
// =========================================

const CACHE_NAME = "smart-pekua-admin-v2";

const APP_SHELL = [

    // =====================================
    // Main Admin Pages
    // =====================================

    "./login.html",
    "./dashboard.html",
    "./settings.html",
    "./submissions.html",
    "./admin-complaints.html",

    // =====================================
    // Manifest
    // =====================================

    "./manifest.json",


    // =====================================
    // CSS
    // =====================================

    "./css/admin-login.css",
    "./css/settings.css",
    "./css/submissions.css",
    "./css/admin-complaints.css",


    // =====================================
    // JavaScript
    // =====================================

    "./js/admin-login.js",
    "./js/admin-auth.js",
    "./js/dashboard.js",
    "./js/settings.js",
    "./js/submissions.js",
    "./js/admin-complaints.js",
    "./js/firebase.js"

];


// =========================================
// INSTALL
// =========================================

self.addEventListener("install", (event) => {

    event.waitUntil(

        caches.open(CACHE_NAME)

            .then((cache) => {

                return cache.addAll(APP_SHELL);

            })

            .then(() => {

                return self.skipWaiting();

            })

    );

});


// =========================================
// ACTIVATE
// =========================================

self.addEventListener("activate", (event) => {

    event.waitUntil(

        caches.keys()

            .then((cacheNames) => {

                return Promise.all(

                    cacheNames

                        .filter((cacheName) => {

                            return cacheName !== CACHE_NAME;

                        })

                        .map((cacheName) => {

                            return caches.delete(cacheName);

                        })

                );

            })

            .then(() => {

                return self.clients.claim();

            })

    );

});


// =========================================
// FETCH
// =========================================

self.addEventListener("fetch", (event) => {

    const request = event.request;

    // শুধুমাত্র GET request handle করবে
    if (request.method !== "GET") {

        return;

    }


    const url = new URL(request.url);


    // =====================================
    // Firebase / Firestore / Authentication
    // =====================================
    //
    // এগুলোর request Service Worker cache করবে না।
    // Firebase data সবসময় live network থেকে আসবে।
    //

    if (

        url.hostname.includes("googleapis.com") ||

        url.hostname.includes("firebaseio.com") ||

        url.hostname.includes("gstatic.com")

    ) {

        return;

    }


    // =====================================
    // Network First
    // =====================================
    //
    // Internet থাকলে নতুন version নেবে।
    // Internet না থাকলে cache থেকে দেখাবে।
    //

    event.respondWith(

        fetch(request)

            .then((response) => {

                // Successful response cache করবে
                if (

                    response &&

                    response.status === 200 &&

                    response.type !== "opaque"

                ) {

                    const responseClone =
                        response.clone();


                    caches.open(CACHE_NAME)

                        .then((cache) => {

                            cache.put(
                                request,
                                responseClone
                            );

                        });

                }


                return response;

            })

            .catch(() => {

                // Network unavailable হলে
                // আগে cache থেকে খুঁজবে

                return caches.match(request);

            })

    );

});