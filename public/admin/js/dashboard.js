
// =========================================
// SMART PEKUA
// ADMIN DASHBOARD
// Admin Role Verification + Statistics
// =========================================

import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

import {
    doc,
    getDoc,
    collection,
    getCountFromServer,
    getDocs
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


// =========================================
// ELEMENTS
// =========================================

const logoutBtn =
    document.getElementById("logoutBtn");


// =========================================
// LOGOUT
// =========================================

if (logoutBtn) {

    logoutBtn.addEventListener("click", async () => {

        const ok = confirm(
            "আপনি কি লগআউট করতে চান?"
        );

        if (!ok) return;

        try {

            await signOut(auth);

            window.location.replace("login.html");

        } catch (error) {

            console.error("Logout Error:", error);

            alert("Logout করা যায়নি। আবার চেষ্টা করুন।");

        }

    });

}


// =========================================
// ADMIN AUTHENTICATION + ROLE CHECK
// =========================================

onAuthStateChanged(auth, async (user) => {

    if (!user) {

        window.location.replace("login.html");

        return;

    }

    try {

        const adminSnapshot = await getDoc(
            doc(db, "admins", user.uid)
        );

        if (
            !adminSnapshot.exists() ||
            adminSnapshot.data().role !== "admin"
        ) {

            alert(
                "আপনার Admin Dashboard ব্যবহারের অনুমতি নেই।"
            );

            await signOut(auth);

            window.location.replace("login.html");

            return;

        }

        console.log(
            "Authorized Admin:",
            user.email
        );

        // Admin verified. Now load dashboard data.
        await loadDashboardStatistics();

        await loadPendingAlerts();

    } catch (error) {

        console.error(
            "Admin Verification Error:",
            error
        );

        alert(
            "অ্যাডমিন যাচাই করা যায়নি। Internet ও Firestore Rules পরীক্ষা করুন।"
        );

        await signOut(auth);

        window.location.replace("login.html");

    }

});


// =========================================
// DASHBOARD STATISTICS
// =========================================

const statistics = [

    {
        id: "statBloodDonors",
        collection: "blood_donors"
    },

    {
        id: "statHospitals",
        collection: "hospitals"
    },

    {
        id: "statDoctors",
        collection: "doctors"
    },

    {
        id: "statAmbulances",
        collection: "ambulances"
    },

    {
        id: "statRentCars",
        collection: "rent_a_cars"
    },

    {
        id: "statCreators",
        collection: "content_creators"
    },

    {
        id: "statSingers",
        collection: "regional_singers"
    },

    {
        id: "statJournalists",
        collection: "journalists"
    },

    {
        id: "statNotices",
        collection: "notices"
    },

    {
        id: "statAdvertisements",
        collection: "advertisements"
    },

    {
        id: "statComplaints",
        collection: "complaints"
    },

    {
        id: "statSubmissions",
        collection: "submissions"
    }

];


// =========================================
// LOAD STATISTICS
// =========================================

async function loadDashboardStatistics() {

    for (const item of statistics) {

        const element =
            document.getElementById(item.id);

        if (!element) continue;

        try {

            const collectionRef =
                collection(db, item.collection);

            const snapshot =
                await getCountFromServer(collectionRef);

            element.textContent =
                snapshot.data().count;

        } catch (error) {

            console.error(
                "Count Error:",
                item.collection,
                error
            );

            element.textContent = "0";

        }

    }

}


// =========================================
// PENDING ALERTS
// =========================================

async function loadPendingAlerts() {

    await Promise.all([
        loadPendingComplaints(),
        loadPendingSubmissions()
    ]);

}


// =========================================
// PENDING COMPLAINTS
// =========================================

async function loadPendingComplaints() {

    const element =
        document.getElementById(
            "pendingComplaintsDashboard"
        );

    if (!element) return;

    try {

        const snapshot = await getDocs(
            collection(db, "complaints")
        );

        let pendingCount = 0;

        snapshot.forEach((docItem) => {

            const data = docItem.data();

            const status = String(
                data.status || "Pending"
            )
            .trim()
            .toLowerCase();

            if (status === "pending") {
                pendingCount++;
            }

        });

        element.textContent = pendingCount;

    } catch (error) {

        console.error(
            "Pending Complaints Error:",
            error
        );

        element.textContent = "0";

    }

}


// =========================================
// PENDING SUBMISSIONS
// =========================================

async function loadPendingSubmissions() {

    const element =
        document.getElementById(
            "pendingSubmissionsDashboard"
        );

    if (!element) return;

    try {

        const snapshot = await getDocs(
            collection(db, "submissions")
        );

        let pendingCount = 0;

        snapshot.forEach((docItem) => {

            const data = docItem.data();

            // Missing status is treated as Pending.

            const status = String(
                data.status || "Pending"
            )
            .trim()
            .toLowerCase();

            if (
                status === "pending" ||
                status === ""
            ) {
                pendingCount++;
            }

        });

        element.textContent = pendingCount;

    } catch (error) {

        console.error(
            "Pending Submissions Error:",
            error
        );

        element.textContent = "0";

    }

}

console.log(
    "Smart Pekua Admin Dashboard Initialized."
);
