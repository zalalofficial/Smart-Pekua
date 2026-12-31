// =========================================
// SMART PEKUA — SECURE ADMIN SETTINGS
// =========================================

import { auth, db } from "../../js/firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const adminEmail = document.getElementById("adminEmail");
const adminUid = document.getElementById("adminUid");
const adminRole = document.getElementById("adminRole");
const authStatus = document.getElementById("authStatus");
const logoutBtn = document.getElementById("logoutBtn");

let authorizedAdmin = false;

function redirectToLogin() {
    window.location.replace("login.html");
}

onAuthStateChanged(auth, async (user) => {
    authorizedAdmin = false;

    if (!user) {
        redirectToLogin();
        return;
    }

    if (logoutBtn) logoutBtn.disabled = true;

    try {
        const snapshot = await getDoc(doc(db, "admins", user.uid));

        if (!snapshot.exists() || snapshot.data()?.role !== "admin") {
            await signOut(auth);
            redirectToLogin();
            return;
        }

        authorizedAdmin = true;

        if (adminEmail) {
            adminEmail.textContent = user.email || "Email পাওয়া যায়নি";
        }

        if (adminUid) {
            adminUid.textContent = user.uid || "UID পাওয়া যায়নি";
        }

        if (adminRole) {
            adminRole.textContent = "Admin";
        }

        if (authStatus) {
            authStatus.textContent = "Authenticated";
        }

        if (logoutBtn) logoutBtn.disabled = false;
    } catch (error) {
        console.error("Settings Admin verification failed:", error);

        try {
            await signOut(auth);
        } catch (signOutError) {
            console.error("Unable to clear unauthorized session:", signOutError);
        }

        redirectToLogin();
    }
});

if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
        if (!authorizedAdmin) return;

        const confirmed = confirm(
            "আপনি কি Admin Panel থেকে Logout করতে চান?"
        );

        if (!confirmed) return;

        logoutBtn.disabled = true;
        logoutBtn.textContent = "⏳ Logout হচ্ছে...";

        try {
            await signOut(auth);
            redirectToLogin();
        } catch (error) {
            console.error("Admin Logout Error:", error);
            alert("❌ Logout করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
            logoutBtn.disabled = false;
            logoutBtn.textContent = "🚪 Logout";
        }
    });
}
