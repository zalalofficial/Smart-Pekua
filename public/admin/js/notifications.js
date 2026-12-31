
import { auth, db } from "../../js/firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

import {
    collection,
    getDocs,
    doc,
    getDoc,
    query,
    orderBy,
    limit,
    deleteDoc,
    updateDoc,
    writeBatch,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

import { getApp } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js";

import {
    getMessaging,
    onMessage
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-messaging.js";


/* =====================================
   SMART PEKUA NOTIFICATION MANAGEMENT
===================================== */

// Android APK and Admin Center use the same Cloudflare notification backend.
const SEND_ENDPOINT = "https://smart-pekua-notifications.zalal-khan-rony.workers.dev/send-notification";

const form = document.getElementById("pushForm");
const sendButton = document.getElementById("sendPushBtn");
const statusBox = document.getElementById("pushStatus");
const historyBox = document.getElementById("notificationHistory");
const deleteAllButton = document.getElementById("deleteAllNotificationsBtn");

const typeInput = document.getElementById("pushType");
const titleInput = document.getElementById("pushTitle");
const bodyInput = document.getElementById("pushBody");
const urlInput = document.getElementById("pushUrl");

const categoryTitle = document.getElementById("categoryTitle");
const categoryDescription = document.getElementById("categoryDescription");

const bloodFields = document.getElementById("bloodFields");
const emergencyFields = document.getElementById("emergencyFields");
const lostFoundFields = document.getElementById("lostFoundFields");
const appUpdateFields = document.getElementById("appUpdateFields");


/* =====================================
   CATEGORY INFORMATION
===================================== */

const categories = {
    general: {
        title: "📢 সাধারণ বিজ্ঞপ্তি",
        description: "সাধারণ তথ্য, ঘোষণা বা গুরুত্বপূর্ণ বার্তা পাঠান।",
        placeholder: "যেমন: গুরুত্বপূর্ণ তথ্য"
    },

    emergency: {
        title: "🚨 জরুরি ঘোষণা",
        description: "জরুরি পরিস্থিতি, দুর্ঘটনা বা গুরুত্বপূর্ণ সতর্কবার্তা পাঠান।",
        placeholder: "যেমন: জরুরি সতর্কবার্তা"
    },

    lost_found: {
        title: "🔎 হারানো / পাওয়া বিজ্ঞপ্তি",
        description: "হারানো বা পাওয়া জিনিস এবং প্রয়োজনীয় যোগাযোগের তথ্য দিন।",
        placeholder: "যেমন: একটি মোবাইল ফোন পাওয়া গেছে"
    },

    blood_request: {
        title: "🩸 রক্তের প্রয়োজন",
        description: "রক্তের গ্রুপ, ব্যাগের সংখ্যা, রোগী, হাসপাতাল ও যোগাযোগের তথ্য দিন।",
        placeholder: "যেমন: জরুরি A+ রক্ত প্রয়োজন"
    },

    app_update: {
        title: "📱 অ্যাপ আপডেট",
        description: "নতুন ভার্সন, আপডেটের বিবরণ ও APK ডাউনলোড লিংক দিন।",
        placeholder: "যেমন: Smart Pekua নতুন আপডেট এসেছে"
    },

    awareness: {
        title: "🌱 জনসচেতনতামূলক বার্তা",
        description: "জনসচেতনতা, স্বাস্থ্য, নিরাপত্তা বা সামাজিক বার্তা পাঠান।",
        placeholder: "যেমন: সচেতনতামূলক বার্তা"
    },

    other: {
        title: "📌 অন্যান্য",
        description: "অন্য যেকোনো প্রয়োজনীয় বিজ্ঞপ্তি পাঠান।",
        placeholder: "বিজ্ঞপ্তির শিরোনাম"
    }
};


/* =====================================
   COMMON HELPERS
===================================== */

function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function showStatus(message, type = "info") {
    statusBox.style.display = "block";
    statusBox.textContent = message;

    const colors = {
        info: ["#f2f7f4", "#315c43"],
        success: ["#e8f7ed", "#176b37"],
        error: ["#fff0ef", "#a32118"]
    };

    const selected = colors[type] || colors.info;

    statusBox.style.background = selected[0];
    statusBox.style.color = selected[1];
}

function formatDate(timestamp) {
    if (!timestamp) return "তারিখ পাওয়া যায়নি";

    try {
        const date = timestamp.toDate
            ? timestamp.toDate()
            : new Date(timestamp);

        return date.toLocaleString("bn-BD", {
            dateStyle: "medium",
            timeStyle: "short"
        });
    } catch {
        return "তারিখ পাওয়া যায়নি";
    }
}

function cleanText(id) {
    return document.getElementById(id)?.value?.trim() || "";
}

function validatePhone(phone) {
    return /^[0-9+\-\s()]{7,20}$/.test(phone);
}

function validateOptionalLink(value) {
    if (!value) return true;

    try {
        if (value.startsWith("/") && !value.startsWith("//")) {
            return true;
        }

        const url = new URL(value);
        return url.protocol === "https:";
    } catch {
        return false;
    }
}

function setRequiredFields(ids, required) {
    ids.forEach(id => {
        const element = document.getElementById(id);
        if (element) element.required = required;
    });
}


/* =====================================
   CATEGORY SWITCHING
===================================== */

function updateCategoryFields() {
    const type = typeInput.value;
    const config = categories[type] || categories.general;

    bloodFields.hidden = type !== "blood_request";
    emergencyFields.hidden = type !== "emergency";
    lostFoundFields.hidden = type !== "lost_found";
    appUpdateFields.hidden = type !== "app_update";

    categoryTitle.textContent = config.title;
    categoryDescription.textContent = config.description;

    titleInput.placeholder = config.placeholder;

    setRequiredFields(
        ["bloodGroup", "bloodUnits", "patientName", "hospitalName", "contactPhone"],
        type === "blood_request"
    );

    setRequiredFields(
        ["lostFoundItem", "lostFoundLocation", "lostFoundContact"],
        type === "lost_found"
    );

    setRequiredFields(
        ["appVersion", "appUpdateLink"],
        type === "app_update"
    );

    setRequiredFields(
        ["emergencyLocation", "emergencyContact"],
        type === "emergency"
    );

    if (type === "blood_request") {
        titleInput.value = "🩸 জরুরী রক্তের প্রয়োজন";
    }

    if (type === "emergency" && !titleInput.value.trim()) {
        titleInput.value = "🚨 জরুরি ঘোষণা";
    }

    if (type === "app_update" && !titleInput.value.trim()) {
        titleInput.value = "📱 Smart Pekua অ্যাপ আপডেট";
    }
}

typeInput.addEventListener("change", updateCategoryFields);
updateCategoryFields();


/* =====================================
   BUILD CATEGORY DETAILS
===================================== */

function buildNotificationDetails(type) {
    if (type === "blood_request") {
        const bloodGroup = cleanText("bloodGroup");
        const units = Number(cleanText("bloodUnits"));
        const patientName = cleanText("patientName");
        const hospitalName = cleanText("hospitalName");
        const contactPhone = cleanText("contactPhone");

        if (!bloodGroup || ![
            "A+", "A-", "B+", "B-",
            "AB+", "AB-", "O+", "O-"
        ].includes(bloodGroup)) {
            throw new Error("সঠিক রক্তের গ্রুপ নির্বাচন করুন।");
        }

        if (!Number.isInteger(units) || units < 1 || units > 50) {
            throw new Error("রক্তের ব্যাগের সংখ্যা ১ থেকে ৫০-এর মধ্যে দিন।");
        }

        if (!patientName || !hospitalName || !contactPhone) {
            throw new Error("রোগী, হাসপাতাল ও যোগাযোগের তথ্য পূরণ করুন।");
        }

        if (!validatePhone(contactPhone)) {
            throw new Error("সঠিক যোগাযোগ নম্বর দিন।");
        }

        return {
            bloodGroup,
            units,
            patientName,
            hospitalName,
            contactPhone
        };
    }


    if (type === "emergency") {
        const location = cleanText("emergencyLocation");
        const contactPhone = cleanText("emergencyContact");

        if (!location || !contactPhone) {
            throw new Error("ঘটনাস্থল ও জরুরি যোগাযোগ নম্বর পূরণ করুন।");
        }

        if (!validatePhone(contactPhone)) {
            throw new Error("সঠিক জরুরি যোগাযোগ নম্বর দিন।");
        }

        return {
            location,
            contactPhone
        };
    }


    if (type === "lost_found") {
        const status = cleanText("lostFoundStatus");
        const item = cleanText("lostFoundItem");
        const location = cleanText("lostFoundLocation");
        const contactPhone = cleanText("lostFoundContact");

        if (!item || !location || !contactPhone) {
            throw new Error("হারানো/পাওয়া বিষয়, স্থান ও যোগাযোগ নম্বর পূরণ করুন।");
        }

        if (!validatePhone(contactPhone)) {
            throw new Error("সঠিক যোগাযোগ নম্বর দিন।");
        }

        return {
            status,
            item,
            location,
            contactPhone
        };
    }


    if (type === "app_update") {
        const appVersion = cleanText("appVersion");
        const updateNotes = cleanText("appUpdateNotes");
        const updateUrl = cleanText("appUpdateLink");

        if (!appVersion || !updateUrl) {
            throw new Error("অ্যাপ ভার্সন ও APK ডাউনলোড লিংক পূরণ করুন।");
        }

        if (!validateOptionalLink(updateUrl) || !updateUrl.startsWith("https://")) {
            throw new Error("APK ডাউনলোডের জন্য সঠিক HTTPS লিংক দিন।");
        }

        return {
            appVersion,
            updateNotes,
            updateUrl
        };
    }

    return {};
}


/* =====================================
   AUTHORIZATION
===================================== */

let currentAdmin = null;

onAuthStateChanged(auth, async user => {
    currentAdmin = null;

    if (!user) {
        window.location.replace("login.html");
        return;
    }

    try {
        const adminSnapshot = await getDoc(doc(db, "admins", user.uid));

        if (!adminSnapshot.exists() || adminSnapshot.data()?.role !== "admin") {
            await signOut(auth);
            window.location.replace("login.html");
            return;
        }

        currentAdmin = user;
        showStatus("অ্যাডমিন হিসেবে লগইন করা হয়েছে।", "success");
        await loadNotificationHistory();
    } catch (error) {
        console.error("Notification admin verification failed:", error);

        try {
            await signOut(auth);
        } catch (signOutError) {
            console.error("Unable to clear unauthorized session:", signOutError);
        }

        window.location.replace("login.html");
    }
});


/* =====================================
   LOGOUT
===================================== */

document.getElementById("logoutBtn")?.addEventListener("click", async () => {
    try {
        await signOut(auth);
        window.location.href = "login.html";
    } catch (error) {
        showStatus("Logout করতে সমস্যা হয়েছে: " + error.message, "error");
    }
});


/* =====================================
   FOREGROUND PUSH MESSAGE
===================================== */

try {
    const messaging = getMessaging(getApp());

    onMessage(messaging, payload => {
        const title = payload.notification?.title || "Smart Pekua";
        const body = payload.notification?.body || "নতুন বিজ্ঞপ্তি এসেছে।";

        showStatus(
            "নতুন নোটিফিকেশন এসেছে:\n" + title + "\n" + body,
            "info"
        );

        loadNotificationHistory();
    });
} catch (error) {
    console.warn("Foreground messaging unavailable:", error);
}


/* =====================================
   SEND NOTIFICATION
===================================== */

form.addEventListener("submit", async event => {
    event.preventDefault();

    if (!currentAdmin) {
        showStatus("অ্যাডমিন লগইন পাওয়া যায়নি।", "error");
        return;
    }

    const title = titleInput.value.trim();
    const body = bodyInput.value.trim();
    const type = typeInput.value;

    let targetUrl = urlInput.value.trim();

    if (!title || !body) {
        showStatus("শিরোনাম ও বিস্তারিত বার্তা লিখুন।", "error");
        return;
    }

    if (!categories[type]) {
        showStatus("সঠিক ক্যাটাগরি নির্বাচন করুন।", "error");
        return;
    }

    try {
        const details = buildNotificationDetails(type);

        if (type === "app_update" && !targetUrl) {
            targetUrl = details.updateUrl;
        }

        if (!validateOptionalLink(targetUrl)) {
            throw new Error("সঠিক HTTPS লিংক অথবা সাইটের path দিন।");
        }

        if (body.length > 240) {
            throw new Error("বিস্তারিত বার্তা ২৪০ অক্ষরের মধ্যে রাখুন।");
        }

        sendButton.disabled = true;
        sendButton.textContent = "⏳ পাঠানো হচ্ছে...";

        showStatus("নোটিফিকেশন পাঠানো হচ্ছে। অপেক্ষা করুন...");

        const idToken = await currentAdmin.getIdToken(true);

        const payload = {
            title,
            body,
            type,
            targetUrl,
            details
        };

        // পুরোনো রক্তের নোটিফিকেশন ব্যবস্থার সঙ্গে সামঞ্জস্য
        if (type === "blood_request") {
            payload.bloodRequest = details;
        }

        const response = await fetch(SEND_ENDPOINT, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + idToken
            },
            body: JSON.stringify(payload)
        });

        const responseText = await response.text();
        let result;

        try {
            result = JSON.parse(responseText);
        } catch {
            const preview = responseText
                .replace(/<[^>]*>/g, " ")
                .replace(/\\s+/g, " ")
                .trim()
                .slice(0, 180);

            throw new Error(
                "সার্ভার JSON পাঠায়নি (HTTP " + response.status + "). " +
                (preview || "Netlify Function চালু/ডেপ্লয় আছে কি না পরীক্ষা করুন।")
            );
        }

        if (!response.ok || result.success === false) {
            throw new Error(
                result.message ||
                result.error ||
                "নোটিফিকেশন পাঠানো যায়নি।"
            );
        }

const total = result.totalDevices ?? result.total ?? result.tokenCount ?? 0;
        const reached = result.reached ?? result.successCount ?? 0;
        const failed = result.failed ?? result.failureCount ?? 0;

        showStatus(
            "✅ নোটিফিকেশন পাঠানো হয়েছে!\n\n" +
            "মোট ডিভাইস: " + total +
            "\nপৌঁছেছে: " + reached +
            "\nব্যর্থ: " + failed,
            "success"
        );

        form.reset();
        updateCategoryFields();

        await loadNotificationHistory();

    } catch (error) {
        console.error("Notification send error:", error);

        showStatus(
            "❌ নোটিফিকেশন পাঠানো যায়নি:\n" + error.message,
            "error"
        );

    } finally {
        sendButton.disabled = false;
        sendButton.textContent = "📨 নোটিফিকেশন পাঠান";
    }
});


/* =====================================
   NOTIFICATION HISTORY
===================================== */

function getCategoryName(type) {
    return categories[type]?.title || "📌 অন্যান্য";
}

function getDetailsHTML(data) {
    const details = data.details || data.bloodRequest || {};

    const rows = [];

    if (data.type === "blood_request") {
        rows.push(
            ["রক্তের গ্রুপ", details.bloodGroup],
            ["ব্যাগ", details.units],
            ["রোগী", details.patientName],
            ["হাসপাতাল", details.hospitalName],
            ["যোগাযোগ", details.contactPhone]
        );
    }

    if (data.type === "emergency") {
        rows.push(
            ["স্থান", details.location],
            ["যোগাযোগ", details.contactPhone]
        );
    }

    if (data.type === "lost_found") {
        rows.push(
            ["ধরন", details.status],
            ["বিষয়", details.item],
            ["স্থান", details.location],
            ["যোগাযোগ", details.contactPhone]
        );
    }

    if (data.type === "app_update") {
        rows.push(
            ["ভার্সন", details.appVersion],
            ["আপডেট", details.updateNotes],
            ["ডাউনলোড", details.updateUrl]
        );
    }

    const filtered = rows.filter(row => row[1] !== undefined && row[1] !== "");

    if (!filtered.length) return "";

    return `
        <div style="margin-top:12px;padding:12px;background:#fff;border-radius:10px">
            ${filtered.map(row => `
                <div style="margin:6px 0;overflow-wrap:anywhere">
                    <strong>${escapeHTML(row[0])}:</strong>
                    ${escapeHTML(row[1])}
                </div>
            `).join("")}
        </div>
    `;
}

async function loadNotificationHistory() {
    if (!currentAdmin) return;

    historyBox.innerHTML = `
        <div class="history-note">ইতিহাস লোড হচ্ছে...</div>
    `;

    try {
        const q = query(
            collection(db, "notifications"),
            orderBy("createdAt", "desc"),
            limit(50)
        );

        const snapshot = await getDocs(q);

        if (snapshot.empty) {
            historyBox.innerHTML = `
                <div class="history-note">
                    এখনো কোনো নোটিফিকেশন পাঠানো হয়নি।
                </div>
            `;
            return;
        }

        historyBox.innerHTML = "";

        snapshot.forEach(snapshotDoc => {
            const data = snapshotDoc.data();
            const id = snapshotDoc.id;

            const resolved = data.status === "resolved";

            const card = document.createElement("div");
            card.className = "history-note";

            const targetUrl = data.targetUrl || data.url || "";

            const safeLink = validateOptionalLink(targetUrl)
                ? targetUrl
                : "";

            card.innerHTML = `
                <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap">
                    <strong>${escapeHTML(getCategoryName(data.type))}</strong>
                    <span style="
                        color:${resolved ? "#176b37" : "#a15c00"};
                        font-weight:700
                    ">
                        ${resolved ? "সমাধান হয়েছে" : "সক্রিয়"}
                    </span>
                </div>

                <h3 style="margin:12px 0 6px;color:#075e3b">
                    ${escapeHTML(data.title || "শিরোনাম নেই")}
                </h3>

                <p style="margin:5px 0;white-space:pre-wrap">
                    ${escapeHTML(data.body || "")}
                </p>

                ${getDetailsHTML(data)}

                ${safeLink ? `
                    <p style="margin-top:10px">
                        <a href="${escapeHTML(safeLink)}"
                           target="_blank"
                           rel="noopener noreferrer">
                           🔗 লিংক খুলুন
                        </a>
                    </p>
                ` : ""}

                <small>
                    ${formatDate(data.createdAt)}
                </small>

                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:13px">
                    ${!resolved ? `
                        <button type="button"
                            data-action="resolve"
                            data-id="${escapeHTML(id)}"
                            style="padding:9px 13px;border:0;border-radius:8px;background:#087443;color:#fff;font-weight:700">
                            ✓ সমাধান হয়েছে
                        </button>
                    ` : ""}

                    <button type="button"
                        data-action="delete"
                        data-id="${escapeHTML(id)}"
                        style="padding:9px 13px;border:0;border-radius:8px;background:#b42318;color:#fff;font-weight:700">
                        🗑️ মুছুন
                    </button>
                </div>
            `;

            historyBox.appendChild(card);
        });

    } catch (error) {
        console.error("History loading error:", error);

        historyBox.innerHTML = `
            <div class="history-note">
                ইতিহাস লোড করা যায়নি।
                <br>${escapeHTML(error.message)}
            </div>
        `;
    }
}


/* =====================================
   RESOLVE / DELETE ACTIONS
===================================== */

historyBox.addEventListener("click", async event => {
    const button = event.target.closest("button[data-action]");

    if (!button || !currentAdmin) return;

    const action = button.dataset.action;
    const id = button.dataset.id;

    if (!id) return;

    try {
        button.disabled = true;

        if (action === "resolve") {
            await updateDoc(doc(db, "notifications", id), {
                status: "resolved",
                resolvedAt: serverTimestamp(),
                resolvedBy: currentAdmin.email
            });

            showStatus("বিজ্ঞপ্তিটি সমাধান হয়েছে হিসেবে চিহ্নিত করা হয়েছে।", "success");
        }

        if (action === "delete") {
            if (!confirm("এই নোটিফিকেশনটি মুছে ফেলতে চান?")) {
                button.disabled = false;
                return;
            }

            await deleteDoc(doc(db, "notifications", id));

            showStatus("নোটিফিকেশন মুছে ফেলা হয়েছে।", "success");
        }

        await loadNotificationHistory();

    } catch (error) {
        console.error("Notification action error:", error);

        showStatus(
            "কাজটি সম্পন্ন করা যায়নি:\n" + error.message,
            "error"
        );

        button.disabled = false;
    }
});


/* =====================================
   DELETE ALL NOTIFICATIONS
===================================== */

deleteAllButton.addEventListener("click", async () => {
    if (!currentAdmin) return;

    const confirmed = confirm(
        "সতর্কতা!\n\nFirestore থেকে সব নোটিফিকেশন মুছে ফেলা হবে।\n\nআপনি কি নিশ্চিত?"
    );

    if (!confirmed) return;

    deleteAllButton.disabled = true;
    deleteAllButton.textContent = "⏳ মুছে ফেলা হচ্ছে...";

    try {
        const snapshot = await getDocs(
            collection(db, "notifications")
        );

        const docs = snapshot.docs;

        for (let i = 0; i < docs.length; i += 450) {
            const batch = writeBatch(db);

            docs.slice(i, i + 450).forEach(item => {
                batch.delete(item.ref);
            });

            await batch.commit();
        }

        showStatus(
            "✅ সব নোটিফিকেশন মুছে ফেলা হয়েছে।",
            "success"
        );

        await loadNotificationHistory();

    } catch (error) {
        console.error("Delete all error:", error);

        showStatus(
            "সব নোটিফিকেশন মুছতে সমস্যা হয়েছে:\n" + error.message,
            "error"
        );

    } finally {
        deleteAllButton.disabled = false;
        deleteAllButton.textContent = "🗑️ সব নোটিফিকেশন মুছুন";
    }
});
