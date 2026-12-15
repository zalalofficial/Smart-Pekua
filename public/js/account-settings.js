
/* =====================================================
   SMART PEKUA
   Account Settings
   Account Deletion Request
   Logout
   Firebase SDK 12.16.0
===================================================== */

import {
    auth,
    db
} from "./firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

import {
    doc,
    getDoc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


// =====================================================
// HTML Elements
// =====================================================

const settingsProfilePhoto =
    document.getElementById("settingsProfilePhoto");

const settingsProfileName =
    document.getElementById("settingsProfileName");

const settingsProfileEmail =
    document.getElementById("settingsProfileEmail");

const deleteAccountBtn =
    document.getElementById("deleteAccountBtn");

const deletionRequestStatus =
    document.getElementById("deletionRequestStatus");

const settingsLogoutBtn =
    document.getElementById("settingsLogoutBtn");

const settingsStatus =
    document.getElementById("settingsStatus");


// =====================================================
// Default Avatar
// =====================================================

const DEFAULT_AVATAR =
    "data:image/svg+xml," +
    encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg"
             width="120" height="120"
             viewBox="0 0 120 120">
            <rect width="120" height="120"
                  rx="60" fill="#e5f3eb"/>
            <circle cx="60" cy="43" r="23"
                    fill="#0b7a4b"/>
            <path d="M18 112c3-25 19-38 42-38
                     s39 13 42 38"
                  fill="#0b7a4b"/>
        </svg>
    `);


// =====================================================
// Status
// =====================================================

function showSettingsStatus(message, isError = false) {

    if (!settingsStatus) return;

    settingsStatus.textContent = message;

    settingsStatus.style.color =
        isError ? "#d32f2f" : "#087346";
}


// =====================================================
// Profile Display
// =====================================================

function showSettingsProfile(user) {

    if (settingsProfileName) {

        settingsProfileName.textContent =
            user.displayName || "Smart Pekua User";
    }

    if (settingsProfileEmail) {

        settingsProfileEmail.textContent =
            user.email || "ইমেইল পাওয়া যায়নি";
    }

    if (settingsProfilePhoto) {

        settingsProfilePhoto.src =
            user.photoURL || DEFAULT_AVATAR;

        settingsProfilePhoto.onerror = () => {
            settingsProfilePhoto.src = DEFAULT_AVATAR;
        };
    }
}


// =====================================================
// Deletion Button State
// =====================================================

function setDeletionButton(disabled, text) {

    if (!deleteAccountBtn) return;

    deleteAccountBtn.disabled = disabled;

    const strong =
        deleteAccountBtn.querySelector("strong");

    if (strong && text) {
        strong.textContent = text;
    }
}


// =====================================================
// Load Existing Deletion Request
// =====================================================

async function loadDeletionRequest(user) {

    if (!deletionRequestStatus || !deleteAccountBtn) {
        return;
    }

    setDeletionButton(true, "অনুরোধ যাচাই হচ্ছে");

    deletionRequestStatus.textContent =
        "আপনার অনুরোধের অবস্থা যাচাই হচ্ছে...";

    try {

        const requestRef = doc(
            db,
            "account_deletion_requests",
            user.uid
        );

        const snapshot =
            await getDoc(requestRef);

        if (!snapshot.exists()) {

            deletionRequestStatus.textContent =
                "আপনার অ্যাকাউন্ট সক্রিয় আছে। প্রয়োজন হলে মুছে ফেলার অনুরোধ করতে পারবেন।";

            setDeletionButton(
                false,
                "অ্যাকাউন্ট মুছে ফেলার অনুরোধ"
            );

            return;
        }

        const data = snapshot.data();

        if (data.status === "pending") {

            deletionRequestStatus.textContent =
                "⏳ আপনার অনুরোধ অ্যাডমিন যাচাই করছেন।";

            setDeletionButton(
                true,
                "অনুরোধ অপেক্ষমাণ"
            );

        } else if (data.status === "processing") {

            deletionRequestStatus.textContent =
                "🔄 আপনার অ্যাকাউন্ট মুছে ফেলার প্রক্রিয়া চলছে।";

            setDeletionButton(
                true,
                "অ্যাকাউন্ট মুছে ফেলা হচ্ছে"
            );

        } else if (data.status === "approved") {

            deletionRequestStatus.textContent =
                "অনুরোধ অনুমোদিত হয়েছে। অ্যাকাউন্ট মুছে ফেলার প্রক্রিয়া সম্পন্ন হয়েছে।";

            setDeletionButton(
                true,
                "অনুরোধ অনুমোদিত"
            );

        } else if (data.status === "rejected") {

            deletionRequestStatus.textContent =
                "❌ আপনার আগের অনুরোধটি অ্যাডমিন বাতিল করেছেন। প্রয়োজনে সাপোর্টে যোগাযোগ করুন।";

            setDeletionButton(
                true,
                "অনুরোধ বাতিল হয়েছে"
            );

        } else {

            deletionRequestStatus.textContent =
                "অনুরোধের অবস্থা পাওয়া যায়নি। সাপোর্টে যোগাযোগ করুন।";

            setDeletionButton(
                true,
                "অনুরোধ যাচাই প্রয়োজন"
            );
        }

    } catch (error) {

        console.error(
            "Deletion Request Load Error:",
            error
        );

        deletionRequestStatus.textContent =
            "অনুরোধের অবস্থা যাচাই করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করুন।";

        setDeletionButton(
            true,
            "যাচাই করা যায়নি"
        );
    }
}


// =====================================================
// Submit Deletion Request
// =====================================================

async function submitDeletionRequest() {

    const user = auth.currentUser;

    if (!user) {

        showSettingsStatus(
            "অনুরোধ করতে আগে লগইন করুন।",
            true
        );

        return;
    }

    const confirmed = confirm(
        "আপনি কি সত্যিই অ্যাকাউন্ট মুছে ফেলার অনুরোধ করতে চান?\n\n" +
        "আপনার অনুরোধ অ্যাডমিন যাচাই করবেন। অনুমোদনের আগে অ্যাকাউন্ট মুছে যাবে না।"
    );

    if (!confirmed) return;

    setDeletionButton(true, "অনুরোধ জমা হচ্ছে");

    deletionRequestStatus.textContent =
        "আপনার অনুরোধ জমা হচ্ছে...";

    try {

        const requestRef = doc(
            db,
            "account_deletion_requests",
            user.uid
        );

        const existingRequest =
            await getDoc(requestRef);

        if (existingRequest.exists()) {

            await loadDeletionRequest(user);

            showSettingsStatus(
                "আপনার একটি অনুরোধ আগে থেকেই রয়েছে।"
            );

            return;
        }

        const provider =
            user.providerData?.[0]?.providerId || "unknown";

        await setDoc(requestRef, {

            uid: user.uid,

            displayName:
                user.displayName || "Smart Pekua User",

            email:
                user.email || "",

            photoURL:
                user.photoURL || "",

            provider,

            status: "pending",

            requestedAt: serverTimestamp()

        });

        deletionRequestStatus.textContent =
            "✅ আপনার অনুরোধ সফলভাবে জমা হয়েছে। অ্যাডমিন যাচাই করার পর সিদ্ধান্ত জানানো হবে।";

        setDeletionButton(
            true,
            "অনুরোধ অপেক্ষমাণ"
        );

        showSettingsStatus(
            "আপনার অনুরোধ জমা হয়েছে।"
        );

    } catch (error) {

        console.error(
            "Deletion Request Submit Error:",
            error
        );

        deletionRequestStatus.textContent =
            "অনুরোধ জমা হয়নি। ইন্টারনেট সংযোগ বা Firestore Rules পরীক্ষা করুন।";

        setDeletionButton(
            false,
            "আবার অনুরোধ করুন"
        );

        showSettingsStatus(
            "অনুরোধ জমা দেওয়া যায়নি।",
            true
        );
    }
}


// =====================================================
// Deletion Button
// =====================================================

if (deleteAccountBtn) {

    deleteAccountBtn.addEventListener(
        "click",
        submitDeletionRequest
    );
}


// =====================================================
// Logout
// =====================================================

if (settingsLogoutBtn) {

    settingsLogoutBtn.addEventListener(
        "click",
        async () => {

            const confirmed = confirm(
                "আপনি কি Smart Pekua থেকে লগআউট করতে চান?"
            );

            if (!confirmed) return;

            settingsLogoutBtn.disabled = true;

            showSettingsStatus(
                "লগআউট করা হচ্ছে..."
            );

            try {

                await signOut(auth);

                window.location.replace("account.html");

            } catch (error) {

                console.error(
                    "Settings Logout Error:",
                    error
                );

                showSettingsStatus(
                    "লগআউট করা যায়নি। আবার চেষ্টা করুন।",
                    true
                );

                settingsLogoutBtn.disabled = false;
            }
        }
    );
}


// =====================================================
// Authentication State
// =====================================================

onAuthStateChanged(auth, async (user) => {

    if (!user) {

        window.location.replace("account.html");

        return;
    }

    showSettingsProfile(user);

    await loadDeletionRequest(user);

    showSettingsStatus(
        "আপনার অ্যাকাউন্ট সেটিংস প্রস্তুত।"
    );
});


console.log(
    "Smart Pekua Account Settings Initialized."
);
