
// =========================================
// SMART PEKUA
// Firebase Configuration + App Check
// Google + Facebook Authentication
// Android Native Auth Persistence
// Firebase SDK 12.16.0
// =========================================

import {
    initializeApp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js";

import {
    getFirestore,
    initializeFirestore,
    persistentLocalCache,
    persistentMultipleTabManager
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

import {
    getAuth,
    initializeAuth,
    indexedDBLocalPersistence,
    GoogleAuthProvider,
    FacebookAuthProvider
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

import {
    initializeAppCheck,
    ReCaptchaEnterpriseProvider
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-app-check.js";


/* ==============================
   FIREBASE CONFIGURATION
============================== */

const firebaseConfig = {
    apiKey: "AIzaSyCmt2XwFwU0ZQf55XFViIUCZVCjdY1yxcQ",
    authDomain: "smart-pekua-abb44.firebaseapp.com",
    projectId: "smart-pekua-abb44",
    storageBucket: "smart-pekua-abb44.firebasestorage.app",
    messagingSenderId: "605347445387",
    appId: "1:605347445387:web:016b6e99b6de8daa8e728e"
};


/* ==============================
   INITIALIZE FIREBASE
============================== */

const app = initializeApp(firebaseConfig);


/* ==============================
   FIREBASE APP CHECK
============================== */

const appCheck = initializeAppCheck(app, {
    provider: new ReCaptchaEnterpriseProvider(
        "6LcFiTguAAAAAElDiTUVbZmz675MwYj06hwvBNz_"
    ),
    isTokenAutoRefreshEnabled: true
});


/* ==============================
   FIRESTORE
============================== */

// অফলাইন cache: ইন্টারনেট থাকলে সার্ভার থেকেই নতুন তথ্য আসে
let db;
try {
    db = initializeFirestore(app, {
        localCache: persistentLocalCache({
            tabManager: persistentMultipleTabManager()
        })
    });
} catch (error) {
    db = getFirestore(app);
}


/* ==============================
   FIREBASE AUTH
   ANDROID + WEBSITE
============================== */

const isNativePlatform =
    typeof window !== "undefined" &&
    window.Capacitor &&
    typeof window.Capacitor.isNativePlatform === "function" &&
    window.Capacitor.isNativePlatform();

let auth;

if (isNativePlatform) {

    try {

        auth = initializeAuth(app, {
            persistence: indexedDBLocalPersistence
        });

        console.log(
            "Smart Pekua: Android Firebase Auth persistence initialized."
        );

    } catch (error) {

        if (error.code === "auth/already-initialized") {

            auth = getAuth(app);

        } else {

            throw error;

        }
    }

} else {

    auth = getAuth(app);

    console.log(
        "Smart Pekua: Website Firebase Auth initialized."
    );
}


/* ==============================
   GOOGLE PROVIDER
============================== */

const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
    prompt: "select_account"
});


/* ==============================
   FACEBOOK PROVIDER
============================== */

const facebookProvider = new FacebookAuthProvider();

facebookProvider.addScope("email");


/* ==============================
   EXPORT FIREBASE SERVICES
============================== */

export {
    app,
    db,
    auth,
    appCheck,
    googleProvider,
    facebookProvider
};


console.log(
    "Smart Pekua Firebase + App Check + Google + Facebook Auth initialized."
);
