
// =========================================
// SMART PEKUA
// ADMIN ACCOUNT MANAGEMENT
// Netlify Function Integration
// Retry Processing Requests
// =========================================

import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


// =========================================
// ELEMENTS
// =========================================

const requestList = document.getElementById("requestList");
const pendingCount = document.getElementById("pendingCount");
const approvedCount = document.getElementById("approvedCount");
const rejectedCount = document.getElementById("rejectedCount");
const logoutBtn = document.getElementById("logoutBtn");

const API_URL = "/.netlify/functions/account-deletion";


// =========================================
// NETLIFY API
// =========================================


async function callDeletionAPI(action, uid = "") {

    const user = auth.currentUser;

    if (!user) {
        throw new Error("অ্যাডমিন লগইন পাওয়া যায়নি।");
    }

    const token = await user.getIdToken();

    const response = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
        },
        body: JSON.stringify({
            action,
            uid
        })
    });

    const rawResponse = await response.text();

    console.log("Deletion API Status:", response.status);
    console.log("Deletion API Raw Response:", rawResponse);

    let result;

    try {
        result = JSON.parse(rawResponse);
    } catch {
        throw new Error(
            "সার্ভারের উত্তর: " +
            rawResponse.slice(0, 500)
        );
    }

    if (!response.ok || !result.success) {
        throw new Error(
            result.message || "সার্ভার অনুরোধ গ্রহণ করেনি।"
        );
    }

    return result;
}

// =========================================
// LOGOUT
// =========================================

if (logoutBtn) {

    logoutBtn.addEventListener("click", async () => {

        if (!confirm("আপনি কি লগআউট করতে চান?")) {
            return;
        }

        try {
            await signOut(auth);
            window.location.replace("login.html");

        } catch (error) {
            console.error("Logout Error:", error);
            alert("Logout ব্যর্থ হয়েছে।");
        }

    });

}


// =========================================
// ADMIN AUTHENTICATION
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

            alert("আপনার এই পেজ ব্যবহারের অনুমতি নেই।");

            await signOut(auth);

            window.location.replace("login.html");

            return;
        }

        console.log("Authorized Admin:", user.email);

        await loadDeletionRequests();

    } catch (error) {

        console.error("Admin Verification Error:", error);

        requestList.textContent =
            "অ্যাডমিন যাচাই করা যায়নি। Internet ও Firestore Rules পরীক্ষা করুন।";

    }

});


// =========================================
// LOAD DELETION REQUESTS
// =========================================

async function loadDeletionRequests() {

    requestList.textContent = "অনুরোধ লোড হচ্ছে...";

    try {

        const result = await callDeletionAPI("list");

        const requests = Array.isArray(result.requests)
            ? result.requests
            : [];

        requests.sort((a, b) => {
            return new Date(b.requestedAt || 0) -
                   new Date(a.requestedAt || 0);
        });

        updateSummary(requests);
        renderRequests(requests);

    } catch (error) {

        console.error("Load Requests Error:", error);

        requestList.textContent =
            error.message || "অনুরোধ লোড করা যায়নি।";

    }

}


// =========================================
// UPDATE SUMMARY
// =========================================

function updateSummary(requests) {

    let pending = 0;
    let approved = 0;
    let rejected = 0;

    requests.forEach(request => {

        const status = String(request.status || "pending")
            .toLowerCase();

        if (status === "pending") pending++;
        if (status === "approved") approved++;
        if (status === "rejected") rejected++;

    });

    pendingCount.textContent = pending;
    approvedCount.textContent = approved;
    rejectedCount.textContent = rejected;

}


// =========================================
// HANDLE APPROVE / REJECT / RETRY
// =========================================

async function handleRequest(action, uid, button, isRetry = false) {

    if (action === "approve" && isRetry) {

        const confirmed = confirm(
            "এই অনুরোধটি আগে থেকেই প্রক্রিয়াধীন।\n\n" +
            "আপনি কি প্রক্রিয়াটি আবার চালানোর চেষ্টা করতে চান?\n\n" +
            "সার্ভার ৫ মিনিটের আগে পুনরায় চেষ্টা করতে নাও দিতে পারে।"
        );

        if (!confirmed) return;

    } else if (action === "approve") {

        const confirmed = confirm(
            "সতর্কতা!\n\n" +
            "এই ব্যবহারকারীর Firebase অ্যাকাউন্ট ও প্রোফাইল স্থায়ীভাবে মুছে ফেলা হবে।\n\n" +
            "আপনি কি নিশ্চিতভাবে অনুমোদন করতে চান?"
        );

        if (!confirmed) return;

    } else {

        const confirmed = confirm(
            "আপনি কি এই অ্যাকাউন্ট মুছে ফেলার অনুরোধ বাতিল করতে চান?"
        );

        if (!confirmed) return;

    }

    const originalText = button.textContent;

    button.disabled = true;
    button.textContent = "প্রক্রিয়াধীন...";

    try {

        const result = await callDeletionAPI(action, uid);

        alert(result.message || "অনুরোধ সম্পন্ন হয়েছে।");

        await loadDeletionRequests();

    } catch (error) {

        console.error("Request Action Error:", error);

        alert(
            error.message || "অনুরোধটি সম্পন্ন করা যায়নি।"
        );

        button.disabled = false;
        button.textContent = originalText;

    }

}


// =========================================
// CREATE ACTION BUTTON
// =========================================

function createActionButton(text, className, callback) {

    const button = document.createElement("button");

    button.className = className;
    button.textContent = text;

    button.addEventListener("click", callback);

    return button;
}


// =========================================
// RENDER REQUESTS
// =========================================

function renderRequests(requests) {

    requestList.replaceChildren();

    if (!requests.length) {

        const empty = document.createElement("div");

        empty.className = "empty-message";
        empty.textContent =
            "এখনো কোনো অ্যাকাউন্ট মুছে ফেলার অনুরোধ পাওয়া যায়নি।";

        requestList.appendChild(empty);

        return;
    }

    requests.forEach(request => {

        const card = document.createElement("article");
        card.className = "request-card";

        const title = document.createElement("h3");

        title.textContent =
            request.displayName || "নাম পাওয়া যায়নি";

        const email = document.createElement("p");

        email.className = "request-meta";
        email.textContent =
            "ইমেইল: " + (request.email || "পাওয়া যায়নি");

        const uid = document.createElement("p");

        uid.className = "request-meta";
        uid.textContent =
            "User ID: " + (request.uid || request.id || "");

        const provider = document.createElement("p");

        provider.className = "request-meta";
        provider.textContent =
            "Login Provider: " + (request.provider || "পাওয়া যায়নি");

        const status = document.createElement("span");

        status.className = "request-status";

        const currentStatus = String(
            request.status || "pending"
        ).toLowerCase();

        const statusLabels = {
            pending: "অপেক্ষমাণ",
            processing: "প্রক্রিয়াধীন",
            approved: "অনুমোদিত",
            rejected: "বাতিল"
        };

        status.textContent =
            statusLabels[currentStatus] || currentStatus;

        const date = document.createElement("p");

        date.className = "request-meta";

        let dateText = "তারিখ পাওয়া যায়নি";

        if (request.requestedAt) {

            const parsedDate = new Date(request.requestedAt);

            if (!isNaN(parsedDate.getTime())) {
                dateText = parsedDate.toLocaleString("bn-BD");
            }

        }

        date.textContent = "অনুরোধের তারিখ: " + dateText;

        card.append(
            title,
            email,
            uid,
            provider,
            status,
            date
        );


        // =================================
        // ACTION BUTTONS
        // =================================

        const actions = document.createElement("div");

        actions.className = "request-actions";

        const requestUid = request.uid || request.id;


        // Pending: Approve + Reject

        if (currentStatus === "pending") {

            const approveBtn = createActionButton(
                "✓ অনুমোদন",
                "approve-btn",
                () => handleRequest(
                    "approve",
                    requestUid,
                    approveBtn
                )
            );

            const rejectBtn = createActionButton(
                "✕ বাতিল",
                "reject-btn",
                () => handleRequest(
                    "reject",
                    requestUid,
                    rejectBtn
                )
            );

            actions.append(
                approveBtn,
                rejectBtn
            );

            card.appendChild(actions);

        }


        // Processing: Retry

        else if (currentStatus === "processing") {

            const retryBtn = createActionButton(
                "↻ আবার চেষ্টা",
                "approve-btn",
                () => handleRequest(
                    "approve",
                    requestUid,
                    retryBtn,
                    true
                )
            );

            actions.appendChild(retryBtn);

            card.appendChild(actions);

        }


        requestList.appendChild(card);

    });

}
