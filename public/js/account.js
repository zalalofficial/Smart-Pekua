
/* =====================================================
   SMART PEKUA
   User Account & Authentication
   Google + Facebook Native / Web Login
   Profile Information Display
   Firebase SDK 12.16.0
===================================================== */

import {
    auth,
    db,
    googleProvider,
    facebookProvider
} from "./firebase.js";

import {
    signInWithPopup,
    signInWithCredential,
    onAuthStateChanged,
    GoogleAuthProvider,
    FacebookAuthProvider
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

import {
    doc,
    getDoc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


/* ==============================
   HTML ELEMENTS
============================== */

const loginSection = document.getElementById("loginSection");
const profileSection = document.getElementById("profileSection");

const googleLoginBtn = document.getElementById("googleLoginBtn");
const facebookLoginBtn = document.getElementById("facebookLoginBtn");

const profilePhoto = document.getElementById("profilePhoto");
const profileName = document.getElementById("profileName");
const profileEmail = document.getElementById("profileEmail");
const profileProvider = document.getElementById("profileProvider");
const profileCreatedAt = document.getElementById("profileCreatedAt");
const accountStatus = document.getElementById("accountStatus");

const profilePhone = document.getElementById("profilePhone");
const profileUnion = document.getElementById("profileUnion");
const profileAddress = document.getElementById("profileAddress");
const profileBio = document.getElementById("profileBio");


/* ==============================
   DEFAULT PROFILE IMAGE
============================== */

const defaultAvatar =
    "data:image/svg+xml;charset=UTF-8," +
    encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <rect width="100" height="100" rx="50" fill="#e5f4eb"/>
    <circle cx="50" cy="36" r="19" fill="#0b8a55"/>
    <path d="M15 95c2-23 16-35 35-35s33 12 35 35" fill="#0b8a55"/>
    </svg>
    `);


/* ==============================
   NATIVE PLATFORM CHECK
============================== */

function isNativePlatform() {

    return (
        typeof window !== "undefined" &&
        window.Capacitor &&
        typeof window.Capacitor.isNativePlatform === "function" &&
        window.Capacitor.isNativePlatform()
    );
}


/* ==============================
   STATUS MESSAGE
============================== */

function showStatus(message, type = "info") {

    let statusElement = document.getElementById("loginStatus");

    if (!statusElement) {

        statusElement = document.createElement("div");
        statusElement.id = "loginStatus";

        statusElement.style.textAlign = "center";
        statusElement.style.margin = "12px 0";
        statusElement.style.fontSize = "13px";

        if (loginSection) {
            loginSection.appendChild(statusElement);
        }
    }

    statusElement.textContent = message;

    statusElement.style.color =
        type === "error" ? "#d32f2f" :
        type === "success" ? "#087a45" :
        "#64756a";
}


/* ==============================
   BUTTON CONTROL
============================== */

function setButtonsDisabled(disabled) {

    if (googleLoginBtn) {
        googleLoginBtn.disabled = disabled;
    }

    if (facebookLoginBtn) {
        facebookLoginBtn.disabled = disabled;
    }
}


/* ==============================
   AUTH ERROR HANDLER
============================== */

function handleAuthError(error) {

    console.error("Authentication Error:", error);

const errorCode =
    error?.code ||
    error?.message ||
    error?.name ||
    "UNKNOWN_ERROR";
  
    const errorMessage = error?.message || "Unknown error";

    let message = "লগইন করা যায়নি। আবার চেষ্টা করুন।";

    if (
        errorCode === "auth/popup-closed-by-user" ||
        errorCode === "SIGN_IN_CANCELED"
    ) {
        message = "লগইন প্রক্রিয়া বন্ধ করা হয়েছে।";
    }

    else if (
        errorCode === "auth/account-exists-with-different-credential"
    ) {
        message = "এই ইমেইল অন্য একটি লগইন পদ্ধতিতে ব্যবহৃত হয়েছে।";
    }

    else if (
        errorCode === "auth/network-request-failed"
    ) {
        message = "ইন্টারনেট সংযোগ পরীক্ষা করুন।";
    }

    else if (
        errorCode === "CREDENTIAL_NOT_AVAILABLE"
    ) {
        message = "ডিভাইসে Google Credential পাওয়া যায়নি।";
    }

    else if (
        errorCode === "auth/operation-not-allowed"
    ) {
        message = "Firebase-এ এই লগইন পদ্ধতি চালু নেই।";
    }

    showStatus(
        message + " [" + errorCode + "]",
        "error"
    );

    console.error("Authentication Error Details:", errorMessage);
  console.error("Full Error Object:", JSON.stringify(error, Object.getOwnPropertyNames(error)));
}

/* ==============================
   NATIVE GOOGLE LOGIN
============================== */

async function nativeGoogleLogin() {

    const nativeAuth = window.SmartPekuaNativeAuth;

    if (!nativeAuth || typeof nativeAuth.signInWithGoogle !== "function") {
        throw new Error("Native Google Authentication bridge is not available.");
    }

    const result = await nativeAuth.signInWithGoogle();

    const idToken = result?.credential?.idToken;

    if (!idToken) {
        throw new Error("Google ID Token পাওয়া যায়নি।");
    }

    const credential = GoogleAuthProvider.credential(idToken);

    return await signInWithCredential(auth, credential);
}
/* ==============================
   NATIVE FACEBOOK LOGIN
============================== */

async function nativeFacebookLogin() {

    const nativeAuth = window.SmartPekuaNativeAuth;

    if (!nativeAuth || typeof nativeAuth.signInWithFacebook !== "function") {
        throw new Error("Native Facebook Authentication bridge is not available.");
    }

    const result = await nativeAuth.signInWithFacebook();

    const accessToken = result?.credential?.accessToken;

    if (!accessToken) {
        throw new Error("Facebook Access Token পাওয়া যায়নি।");
    }

    const credential = FacebookAuthProvider.credential(accessToken);

    return await signInWithCredential(auth, credential);
}
/* ==============================
   SAVE BASIC USER PROFILE
============================== */

async function saveUserProfile(user) {

    const provider =
        user.providerData?.[0]?.providerId || "unknown";

    const profileRef = doc(
        db,
        "user_profiles",
        user.uid
    );

    await setDoc(profileRef, {

        uid: user.uid,

        displayName: user.displayName || "",

        email: user.email || "",

        photoURL: user.photoURL || "",

        provider: provider,

        updatedAt: serverTimestamp()

    }, {
        merge: true
    });
}


/* ==============================
   ACCOUNT CREATION DATE
============================== */

function getAccountCreationDate(user) {

    if (!user.metadata?.creationTime) {
        return "তথ্য পাওয়া যায়নি";
    }

    const date = new Date(user.metadata.creationTime);

    return date.toLocaleDateString("bn-BD", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}


/* ==============================
   PROVIDER NAME
============================== */

function getProviderName(user) {

    const provider =
        user.providerData?.[0]?.providerId || "";

    if (provider === "google.com") {
        return "Google";
    }

    if (provider === "facebook.com") {
        return "Facebook";
    }

    return "অন্যান্য";
}


/* ==============================
   DISPLAY PROFILE FIELD
============================== */

function setProfileField(element, value, fallback) {

    if (!element) return;

    element.textContent =
        value && String(value).trim()
            ? value
            : fallback;
}


/* ==============================
   SHOW USER PROFILE
============================== */

async function showUserProfile(user) {

    try {

        if (loginSection) {
            loginSection.style.display = "none";
        }

        if (profileSection) {
            profileSection.style.display = "block";
        }


        /* BASIC AUTH INFORMATION */

        setProfileField(
            profileName,
            user.displayName,
            "নাম যোগ করা হয়নি"
        );

        setProfileField(
            profileEmail,
            user.email,
            "ইমেইল পাওয়া যায়নি"
        );

        setProfileField(
            profileProvider,
            getProviderName(user),
            "অন্যান্য"
        );

        setProfileField(
            profileCreatedAt,
            getAccountCreationDate(user),
            "তথ্য পাওয়া যায়নি"
        );


        /* PROFILE PHOTO */

        if (profilePhoto) {

            profilePhoto.src =
                user.photoURL || defaultAvatar;

            profilePhoto.onerror = () => {
                profilePhoto.src = defaultAvatar;
            };
        }


        /* ACCOUNT STATUS */

        setProfileField(
            accountStatus,
            "সক্রিয় অ্যাকাউন্ট",
            "সক্রিয় অ্যাকাউন্ট"
        );


        /* LOAD FIRESTORE PROFILE */

        const profileRef = doc(
            db,
            "user_profiles",
            user.uid
        );

        const profileSnap = await getDoc(profileRef);

        if (profileSnap.exists()) {

            const profile = profileSnap.data();

            setProfileField(
                profileName,
                profile.displayName || user.displayName,
                "নাম যোগ করা হয়নি"
            );

            setProfileField(
                profilePhone,
                profile.phone,
                "তথ্য যোগ করা হয়নি"
            );

            setProfileField(
                profileUnion,
                profile.union,
                "তথ্য যোগ করা হয়নি"
            );

            setProfileField(
                profileAddress,
                profile.address,
                "তথ্য যোগ করা হয়নি"
            );

            setProfileField(
                profileBio,
                profile.bio,
                "তথ্য যোগ করা হয়নি"
            );

        } else {

            setProfileField(profilePhone, "", "তথ্য যোগ করা হয়নি");
            setProfileField(profileUnion, "", "তথ্য যোগ করা হয়নি");
            setProfileField(profileAddress, "", "তথ্য যোগ করা হয়নি");
            setProfileField(profileBio, "", "তথ্য যোগ করা হয়নি");

        }

    } catch (error) {

        console.error("Profile Display Error:", error);

        showStatus(
            "প্রোফাইলের কিছু তথ্য লোড করা যায়নি।",
            "error"
        );
    }
}


/* ==============================
   GOOGLE LOGIN
   NATIVE APK + WEBSITE
============================== */

if (googleLoginBtn) {

    googleLoginBtn.addEventListener("click", async () => {

        try {

            setButtonsDisabled(true);

            showStatus("Google লগইন হচ্ছে...");

            let result;

            if (isNativePlatform()) {

                result = await nativeGoogleLogin();

            } else {

                result = await signInWithPopup(
                    auth,
                    googleProvider
                );

            }

            await saveUserProfile(result.user);

            await showUserProfile(result.user);

            showStatus("Google লগইন সফল হয়েছে।", "success");

        } catch (error) {

            handleAuthError(error);

        } finally {

            setButtonsDisabled(false);

        }

    });

}


/* ==============================
   FACEBOOK LOGIN
   NATIVE APK + WEBSITE
============================== */

if (facebookLoginBtn) {

    facebookLoginBtn.addEventListener("click", async () => {

        try {

            setButtonsDisabled(true);

            showStatus("Facebook লগইন হচ্ছে...");

            let result;

            if (isNativePlatform()) {

                result = await nativeFacebookLogin();

            } else {

                result = await signInWithPopup(
                    auth,
                    facebookProvider
                );

            }

            await saveUserProfile(result.user);

            await showUserProfile(result.user);

            showStatus("Facebook লগইন সফল হয়েছে।", "success");

        } catch (error) {

            handleAuthError(error);

        } finally {

            setButtonsDisabled(false);

        }

    });

}


/* ==============================
   AUTH STATE
============================== */

onAuthStateChanged(auth, async (user) => {

    if (user) {

        try {

            await saveUserProfile(user);

            await showUserProfile(user);

        } catch (error) {

            console.error("Account Initialization Error:", error);

            showStatus(
                "অ্যাকাউন্টের তথ্য লোড করতে সমস্যা হয়েছে।",
                "error"
            );
        }

    } else {

        if (profileSection) {
            profileSection.style.display = "none";
        }

        if (loginSection) {
            loginSection.style.display = "block";
        }

    }

});


console.log("Smart Pekua Account + Native/Web Authentication initialized.");
