// =========================================
// SMART PEKUA
// Admin Settings
// =========================================

import { auth } from "./firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";


// =========================================
// Elements
// =========================================

const adminEmail =
    document.getElementById("adminEmail");

const adminUid =
    document.getElementById("adminUid");

const adminRole =
    document.getElementById("adminRole");

const authStatus =
    document.getElementById("authStatus");

const logoutBtn =
    document.getElementById("logoutBtn");


// =========================================
// Authentication
// =========================================

onAuthStateChanged(auth, (user) => {

    // -----------------------------------------
    // Not logged in
    // -----------------------------------------

    if (!user) {

        window.location.replace("login.html");

        return;

    }


    // -----------------------------------------
    // Admin Email
    // -----------------------------------------

    if (adminEmail) {

        adminEmail.textContent =
            user.email || "Email পাওয়া যায়নি";

    }


    // -----------------------------------------
    // Admin UID
    // -----------------------------------------

    if (adminUid) {

        adminUid.textContent =
            user.uid || "UID পাওয়া যায়নি";

    }


    // -----------------------------------------
    // Role
    // -----------------------------------------

    if (adminRole) {

        adminRole.textContent =
            "Admin";

    }


    // -----------------------------------------
    // Authentication Status
    // -----------------------------------------

    if (authStatus) {

        authStatus.textContent =
            "Authenticated";

    }

});


// =========================================
// Logout
// =========================================

if (logoutBtn) {

    logoutBtn.addEventListener(
        "click",
        async () => {

            const confirmed =
                confirm(
                    "আপনি কি Admin Panel থেকে Logout করতে চান?"
                );


            if (!confirmed) {

                return;

            }


            logoutBtn.disabled =
                true;


            logoutBtn.textContent =
                "⏳ Logout হচ্ছে...";


            try {

                await signOut(auth);


                window.location.replace(
                    "login.html"
                );


            } catch (error) {

                console.error(
                    "Admin Logout Error:",
                    error
                );


                alert(
                    "❌ Logout করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।"
                );


                logoutBtn.disabled =
                    false;


                logoutBtn.textContent =
                    "🚪 Logout";

            }

        }
    );

}