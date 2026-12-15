import { auth } from "./firebase.js";

import {

onAuthStateChanged,
signOut

} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

// =========================
// Login Check
// =========================

onAuthStateChanged(auth, (user) => {

    if (!user) {

        window.location.replace("login.html");

    }

});

// =========================
// Logout
// =========================

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {

    logoutBtn.addEventListener("click", async (e) => {

        e.preventDefault();

        const ok = confirm("আপনি কি লগআউট করতে চান?");

        if (!ok) return;

        try {

            await signOut(auth);

            alert("✅ সফলভাবে লগআউট হয়েছে");

            window.location.replace("login.html");

        } catch (error) {

            console.error(error);

            alert("❌ লগআউট করা যায়নি");

        }

    });

}