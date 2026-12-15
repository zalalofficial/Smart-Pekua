/* =========================================
   SMART PEKUA
   Firebase Cloud Messaging Service Worker
========================================= */

importScripts(
    "https://www.gstatic.com/firebasejs/12.16.0/firebase-app-compat.js"
);

importScripts(
    "https://www.gstatic.com/firebasejs/12.16.0/firebase-messaging-compat.js"
);


/* =========================================
   Firebase Configuration
========================================= */

const firebaseConfig = {

    apiKey: "AIzaSyCmt2XwFwU0ZQf55XFViIUCZVCjdY1yxcQ",

    authDomain: "smart-pekua-abb44.firebaseapp.com",

    projectId: "smart-pekua-abb44",

    storageBucket: "smart-pekua-abb44.firebasestorage.app",

    messagingSenderId: "605347445387",

    appId: "1:605347445387:web:016b6e99b6de8daa8e728e"

};


/* =========================================
   Initialize Firebase
========================================= */

firebase.initializeApp(firebaseConfig);


/* =========================================
   Firebase Messaging
========================================= */

const messaging =
    firebase.messaging();


/* =========================================
   Background Notification
========================================= */

messaging.onBackgroundMessage(
    function(payload) {

        console.log(
            "Background message received:",
            payload
        );


        const notificationTitle =
            payload.notification?.title ||
            "Smart Pekua";


        const notificationOptions = {

            body:
                payload.notification?.body ||
                "নতুন একটি নোটিশ প্রকাশ হয়েছে।",

            icon:
                "/icons/icon-192.png",

            badge:
                "/icons/icon-192.png",

            data: {

                url:
                    payload.data?.url ||
                    "/notices.html"

            }

        };


        self.registration.showNotification(
            notificationTitle,
            notificationOptions
        );

    }
);


/* =========================================
   Notification Click
========================================= */

self.addEventListener(
    "notificationclick",
    function(event) {

        event.notification.close();


        const url =
            event.notification?.data?.url ||
            "/notices.html";


        event.waitUntil(

            clients.matchAll({
                type: "window",
                includeUncontrolled: true
            })

            .then(
                function(clientList) {

                    for (
                        const client of clientList
                    ) {

                        if (
                            "focus" in client
                        ) {

                            client.navigate(url);

                            return client.focus();

                        }

                    }


                    if (
                        clients.openWindow
                    ) {

                        return clients.openWindow(
                            url
                        );

                    }

                }
            )

        );

    }
);