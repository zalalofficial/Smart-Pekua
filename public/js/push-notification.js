
/* SMART PEKUA - Web/PWA + Native Android Push
 * Multi-category notification feed and animated detail panel
 */

import {
    getMessaging,
    getToken,
    onMessage
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-messaging.js";

import {
    getToken as getAppCheckToken
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-app-check.js";

import {
    app,
    db,
    appCheck
} from "./firebase.js";

import {
    collection,
    query,
    orderBy,
    limit,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const VAPID_KEY =
    "BFRXn1z6ngVrJta9Y-uhvTRIoY9cijd43kTvi9e6h14Z0XTxAO2r3hehrF8Ol2bjI7KpAc2jAxbDNjtT942cX3c";

const enableButton = document.getElementById("enablePushButton");
const permissionText = document.getElementById("pushPermissionText");
const list = document.getElementById("notificationList");
const sheet = document.getElementById("notificationSheet");
const notifyButton = document.getElementById("notifyButton");


// =========================================
// PLATFORM DETECTION
// =========================================

function isNativeAndroid() {
    if (window.SmartPekuaNativePush?.isNativeAndroid) {
        return true;
    }

    return !!(
        window.Capacitor?.isNativePlatform?.() &&
        window.Capacitor?.getPlatform?.() === "android"
    );
}

const nativeAndroid = isNativeAndroid();


// =========================================
// CATEGORY CONFIGURATION
// =========================================

const CATEGORY = {
    general: {
        label: "সাধারণ নোটিশ",
        icon: "📢",
        color: "#075e3b",
        background: "#eaf6ef"
    },

    emergency: {
        label: "জরুরি বার্তা",
        icon: "🚨",
        color: "#c62828",
        background: "#fff0f0"
    },

    lost_found: {
        label: "হারানো / পাওয়া",
        icon: "🔎",
        color: "#805500",
        background: "#fff7df"
    },

    blood_request: {
        label: "রক্তের আবেদন",
        icon: "🩸",
        color: "#b42318",
        background: "#fff0f0"
    },

    app_update: {
        label: "অ্যাপ আপডেট",
        icon: "📲",
        color: "#1557a0",
        background: "#edf5ff"
    },

    awareness: {
        label: "জনসচেতনতা",
        icon: "💡",
        color: "#805500",
        background: "#fff8e5"
    },

    other: {
        label: "অন্যান্য",
        icon: "📌",
        color: "#5b4b91",
        background: "#f3efff"
    }
};

function getCategory(type) {
    return CATEGORY[type] || CATEGORY.general;
}


// =========================================
// WEB PUSH SUPPORT
// =========================================

const messagingSupported =
    typeof window !== "undefined" &&
    "Notification" in window &&
    "serviceWorker" in navigator &&
    "PushManager" in window;

let messaging = null;

if (!nativeAndroid) {
    try {
        if (messagingSupported) {
            messaging = getMessaging(app);
        }
    } catch (error) {
        console.warn("Web FCM unavailable:", error);
    }
}

function setStatus(message) {
    if (permissionText) {
        permissionText.textContent = message;
    }
}


// =========================================
// NATIVE ANDROID PUSH
// =========================================

function waitForNativeBridge() {
    return new Promise((resolve, reject) => {

        if (window.SmartPekuaNativePush) {
            resolve(window.SmartPekuaNativePush);
            return;
        }

        const timeout = setTimeout(() => {
            window.removeEventListener(
                "smartpekua-native-push-ready",
                ready
            );

            reject(
                new Error("Native FCM Bridge পাওয়া যায়নি।")
            );
        }, 15000);

        function ready() {
            clearTimeout(timeout);

            if (window.SmartPekuaNativePush) {
                resolve(window.SmartPekuaNativePush);
            } else {
                reject(
                    new Error("Native FCM Bridge পাওয়া যায়নি।")
                );
            }
        }

        window.addEventListener(
            "smartpekua-native-push-ready",
            ready,
            { once: true }
        );
    });
}

async function enableNativePush() {
    try {
        setStatus("Android Native FCM চালু হচ্ছে...");

        const bridge = await waitForNativeBridge();
        const success = await bridge.start();
        const current = bridge.getStatus();

        if (!success) {
            setStatus(
                current.message ||
                "Native FCM চালু করা যায়নি।"
            );

            return false;
        }

        setStatus(
            bridge.getStatus().message ||
            "FCM Token তৈরি হচ্ছে..."
        );

        return true;

    } catch (error) {
        console.error("Native FCM error:", error);

        setStatus("সমস্যা: " + error.message);

        alert(
            "Android Notification চালু করা যায়নি।\n" +
            error.message
        );

        return false;
    }
}

window.addEventListener(
    "smartpekua-native-push-status",
    (event) => {

        if (!nativeAndroid) return;

        const detail = event.detail || {};

        setStatus(
            detail.message ||
            "Android Notification প্রস্তুত হচ্ছে..."
        );

        if (detail.success && enableButton) {
            enableButton.textContent =
                "নোটিফিকেশন চালু আছে ✓";

            enableButton.disabled = true;
        }
    }
);


// =========================================
// WEB/PWA PUSH
// =========================================

async function getRootRegistration() {
    await navigator.serviceWorker.register(
        "/service-worker.js",
        { scope: "/" }
    );

    const registration = await navigator.serviceWorker.ready;

    if (!registration.active) {
        throw new Error(
            "Service Worker এখনো সক্রিয় হয়নি। পেজটি আবার লোড করুন।"
        );
    }

    return registration;
}
async function enableWebPush() {
    try {
        if (!messagingSupported || !messaging) {
            const msg =
                "এই ব্রাউজারে Web Push সমর্থিত নয়। Android Chrome ব্যবহার করুন।";

            setStatus(msg);
            alert(msg);

            return false;
        }

        if (
            location.protocol !== "https:" &&
            location.hostname !== "localhost"
        ) {
            throw new Error(
                "Push Notification চালু করতে HTTPS ওয়েবসাইট প্রয়োজন।"
            );
        }

        let permission = Notification.permission;

        if (permission !== "granted") {
            permission =
                await Notification.requestPermission();
        }

        if (permission !== "granted") {
            setStatus(
                "নোটিফিকেশন অনুমতি দেওয়া হয়নি।"
            );

            return false;
        }

        const registration =
            await getRootRegistration();

        const token = await getToken(
            messaging,
            {
                vapidKey: VAPID_KEY,
                serviceWorkerRegistration: registration
            }
        );

        if (!token) {
            throw new Error("FCM token পাওয়া যায়নি।");
        }

        const standalone =
            window.matchMedia?.(
                "(display-mode: standalone)"
            ).matches ||
            window.navigator.standalone === true;

        const appCheckResult =
            await getAppCheckToken(appCheck);

        if (!appCheckResult?.token) {
            throw new Error("App Check token পাওয়া যায়নি।");
        }

        const saveResponse = await fetch(
            "/.netlify/functions/register-push-token",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "X-Firebase-AppCheck":
                        appCheckResult.token
                },

                body: JSON.stringify({
                    token,
                    platform: standalone
                        ? "web-pwa"
                        : "web",
                    userAgent: navigator.userAgent
                })
            }
        );

        const saveResult =
            await saveResponse.json();

        if (
            !saveResponse.ok ||
            !saveResult.success
        ) {
            throw new Error(
                saveResult.message ||
                "ডিভাইস নিবন্ধন করা যায়নি।"
            );
        }

        setStatus("✅ নোটিফিকেশন চালু হয়েছে।");

        if (enableButton) {
            enableButton.textContent =
                "নোটিফিকেশন চালু আছে ✓";

            enableButton.disabled = true;
        }

        return true;

    } catch (error) {
        console.error("Web Push enable error:", error);

        setStatus("সমস্যা: " + error.message);

        alert(
            "Push Notification চালু করা যায়নি।\n" +
            error.message
        );

        return false;
    }
}


// =========================================
// BUTTON ACTION
// =========================================

async function enablePushNotifications() {
    if (nativeAndroid) {
        return await enableNativePush();
    }

    return await enableWebPush();
}

if (enableButton) {
    enableButton.addEventListener(
        "click",
        enablePushNotifications
    );

    if (
        !nativeAndroid &&
        messagingSupported &&
        Notification.permission === "granted"
    ) {
        setStatus(
            "আপনার ব্রাউজারে নোটিফিকেশন অনুমতি আগে থেকেই চালু আছে।"
        );
    }
}


// =========================================
// DETAIL PANEL STATE
// =========================================

let detailPanel = null;
let currentNotifications = new Map();


// =========================================
// DETAIL PANEL STYLES
// =========================================

function addNotificationStyles() {
    if (document.getElementById("spNotificationStyles")) {
        return;
    }

    const style = document.createElement("style");
    style.id = "spNotificationStyles";

    style.textContent = `
        .sp-notice-card {
            display:flex;
            align-items:flex-start;
            gap:13px;
            padding:15px;
            margin:10px 0;
            border:1px solid #e6eee9;
            border-radius:14px;
            background:#fff;
            cursor:pointer;
            transition:transform .2s ease,box-shadow .2s ease;
            animation:spNoticeIn .35s ease both;
        }

        .sp-notice-card:active {
            transform:scale(.985);
        }

        .sp-notice-card:hover {
            box-shadow:0 5px 16px rgba(0,0,0,.07);
        }

        .sp-notice-icon {
            width:46px;
            height:46px;
            min-width:46px;
            display:flex;
            align-items:center;
            justify-content:center;
            border-radius:13px;
            font-size:23px;
        }

        .sp-notice-content {
            min-width:0;
            flex:1;
        }

        .sp-notice-category {
            display:inline-block;
            font-size:11px;
            font-weight:700;
            padding:4px 8px;
            border-radius:20px;
            margin-bottom:6px;
        }

        .sp-notice-content h3 {
            font-size:15px;
            line-height:1.5;
            margin:0 0 5px;
            color:#18352a;
        }

        .sp-notice-content p {
            font-size:13px;
            line-height:1.65;
            color:#65746c;
            margin:0 0 7px;
            display:-webkit-box;
            -webkit-line-clamp:2;
            -webkit-box-orient:vertical;
            overflow:hidden;
        }

        .sp-notice-time {
            color:#849188;
            font-size:11px;
        }

        .sp-notice-detail {
            padding:18px;
            animation:spDetailIn .3s ease both;
        }

        .sp-detail-back {
            border:0;
            background:#eaf6ef;
            color:#075e3b;
            padding:10px 15px;
            border-radius:9px;
            font-weight:700;
            font-size:14px;
            margin-bottom:20px;
            cursor:pointer;
        }

        .sp-detail-category {
            display:inline-block;
            padding:6px 11px;
            border-radius:30px;
            font-size:12px;
            font-weight:700;
            margin-bottom:12px;
        }

        .sp-detail-title {
            font-size:21px;
            line-height:1.5;
            margin:0 0 12px;
            color:#18352a;
            overflow-wrap:anywhere;
        }

        .sp-detail-body {
            white-space:pre-wrap;
            line-height:1.85;
            color:#405249;
            font-size:15px;
            overflow-wrap:anywhere;
        }

        .sp-detail-box {
            border-radius:13px;
            padding:15px;
            margin:17px 0;
            border:1px solid #e4ebe6;
            background:#f8fbf9;
        }

        .sp-detail-box h4 {
            font-size:16px;
            margin:0 0 13px;
            color:#075e3b;
        }

        .sp-detail-row {
            display:flex;
            flex-wrap:wrap;
            gap:6px;
            padding:8px 0;
            border-bottom:1px solid rgba(0,0,0,.06);
            line-height:1.6;
            font-size:14px;
            overflow-wrap:anywhere;
        }

        .sp-detail-row:last-child {
            border-bottom:0;
        }

        .sp-detail-row strong {
            color:#34483d;
        }

        .sp-detail-action {
            display:block;
            width:100%;
            text-align:center;
            text-decoration:none;
            border:0;
            padding:13px 16px;
            border-radius:10px;
            font-size:15px;
            font-weight:700;
            margin-top:12px;
            cursor:pointer;
            box-sizing:border-box;
        }

        .sp-detail-call {
            color:#fff;
            background:#16803c;
        }

        .sp-detail-link {
            color:#fff;
            background:#075e3b;
        }

        .sp-detail-update {
            color:#fff;
            background:#1557a0;
        }

        .sp-detail-date {
            font-size:12px;
            color:#829087;
            margin:18px 0 8px;
        }

        @keyframes spNoticeIn {
            from {opacity:0;transform:translateY(10px)}
            to {opacity:1;transform:translateY(0)}
        }

        @keyframes spDetailIn {
            from {opacity:0;transform:translateY(14px)}
            to {opacity:1;transform:translateY(0)}
        }

        @media(prefers-reduced-motion:reduce) {
            .sp-notice-card,.sp-notice-detail {
                animation:none;
                transition:none;
            }
        }
    `;

    document.head.appendChild(style);
}


// =========================================
// DETAIL PANEL CREATION
// =========================================

function createDetailPanel() {
    if (detailPanel || !sheet || !list) {
        return detailPanel;
    }

    addNotificationStyles();

    detailPanel = document.createElement("div");
    detailPanel.id = "notificationDetail";
    detailPanel.className = "sp-notice-detail";
    detailPanel.style.display = "none";

    const backButton = document.createElement("button");
    backButton.type = "button";
    backButton.className = "sp-detail-back";
    backButton.textContent = "← সব নোটিফিকেশন";

    backButton.addEventListener("click", showNotificationList);

    const category = document.createElement("div");
    category.id = "notificationDetailCategory";
    category.className = "sp-detail-category";

    const title = document.createElement("h3");
    title.id = "notificationDetailTitle";
    title.className = "sp-detail-title";

    const body = document.createElement("p");
    body.id = "notificationDetailBody";
    body.className = "sp-detail-body";

    const infoBox = document.createElement("div");
    infoBox.id = "notificationDetailInfo";
    infoBox.className = "sp-detail-box";
    infoBox.style.display = "none";

    const infoHeading = document.createElement("h4");
    infoHeading.id = "notificationDetailInfoHeading";

    const infoRows = document.createElement("div");
    infoRows.id = "notificationDetailRows";

    infoBox.append(infoHeading, infoRows);

    const date = document.createElement("div");
    date.id = "notificationDetailDate";
    date.className = "sp-detail-date";

    const callButton = document.createElement("a");
    callButton.id = "notificationDetailCall";
    callButton.className =
        "sp-detail-action sp-detail-call";
    callButton.textContent = "📞 সরাসরি কল করুন";
    callButton.style.display = "none";

    const linkButton = document.createElement("a");
    linkButton.id = "notificationDetailLink";
    linkButton.className =
        "sp-detail-action sp-detail-link";
    linkButton.textContent = "আরও বিস্তারিত দেখুন ↗";
    linkButton.target = "_blank";
    linkButton.rel = "noopener noreferrer";
    linkButton.style.display = "none";

    const updateButton = document.createElement("a");
    updateButton.id = "notificationDetailUpdate";
    updateButton.className =
        "sp-detail-action sp-detail-update";
    updateButton.textContent = "📲 অ্যাপ আপডেট করুন ↗";
    updateButton.target = "_blank";
    updateButton.rel = "noopener noreferrer";
    updateButton.style.display = "none";

    detailPanel.append(
        backButton,
        category,
        title,
        body,
        infoBox,
        callButton,
        updateButton,
        linkButton,
        date
    );

    list.parentNode.insertBefore(
        detailPanel,
        list.nextSibling
    );

    return detailPanel;
}


// =========================================
// SAFE URL VALIDATION
// =========================================

function getSafeTargetUrl(value) {
    const target = String(value || "").trim();

    if (
        target.startsWith("/") &&
        !target.startsWith("//") &&
        !target.includes("\\") &&
        !/[\r\n]/.test(target)
    ) {
        return target;
    }

    try {
        const parsed = new URL(target);

        if (parsed.protocol === "https:") {
            return parsed.href;
        }
    } catch (error) {
        return "";
    }

    return "";
}


// =========================================
// PHONE VALIDATION
// =========================================

function getSafePhone(value) {
    const phone = String(value || "")
        .trim()
        .replace(/[^0-9+]/g, "");

    return /^[+]?[0-9]{7,15}$/.test(phone)
        ? phone
        : "";
}


// =========================================
// DETAIL ROW HELPER
// =========================================

function addDetailRow(container, label, value) {
    if (
        value === undefined ||
        value === null ||
        String(value).trim() === ""
    ) {
        return;
    }

    const row = document.createElement("div");
    row.className = "sp-detail-row";

    const strong = document.createElement("strong");
    strong.textContent = label + ":";

    const span = document.createElement("span");
    span.textContent = String(value);

    row.append(strong, span);
    container.appendChild(row);
}


// =========================================
// CATEGORY DETAIL DATA
// =========================================

function getNotificationDetails(data) {
    const details =
        data.details && typeof data.details === "object"
            ? data.details
            : {};

    // Backward compatibility with old bloodRequest records.
    if (data.type === "blood_request") {
        const oldBlood = data.bloodRequest || {};

        return {
            bloodGroup:
                details.bloodGroup || oldBlood.bloodGroup,

            units:
                details.units || oldBlood.units,

            patientName:
                details.patientName || oldBlood.patientName,

            hospitalName:
                details.hospitalName ||
                details.hospital ||
                oldBlood.hospitalName ||
                oldBlood.hospital,

            contactPhone:
                details.contactPhone || oldBlood.contactPhone
        };
    }

    return details;
}


// =========================================
// RENDER CATEGORY DETAILS
// =========================================

function renderCategoryDetails(data) {
    const infoBox =
        detailPanel.querySelector("#notificationDetailInfo");

    const heading =
        detailPanel.querySelector("#notificationDetailInfoHeading");

    const rows =
        detailPanel.querySelector("#notificationDetailRows");

    const callButton =
        detailPanel.querySelector("#notificationDetailCall");

    const linkButton =
        detailPanel.querySelector("#notificationDetailLink");

    const updateButton =
        detailPanel.querySelector("#notificationDetailUpdate");

    const type = data.type || "general";
    const details = getNotificationDetails(data);

    rows.replaceChildren();

    infoBox.style.display = "none";
    callButton.style.display = "none";
    linkButton.style.display = "none";
    updateButton.style.display = "none";

    callButton.removeAttribute("href");
    linkButton.removeAttribute("href");
    updateButton.removeAttribute("href");

    let phone = "";
    let title = "";

    if (type === "blood_request") {
        title = "🩸 রক্তের আবেদনের বিস্তারিত";

        addDetailRow(rows, "রক্তের গ্রুপ", details.bloodGroup);
        addDetailRow(
            rows,
            "রক্তের পরিমাণ",
            details.units ? details.units + " ব্যাগ" : ""
        );
        addDetailRow(rows, "রোগীর নাম", details.patientName);
        addDetailRow(rows, "হাসপাতাল", details.hospitalName);

        phone = details.contactPhone;

    } else if (type === "emergency") {
        title = "🚨 জরুরি যোগাযোগের তথ্য";

        addDetailRow(rows, "ঘটনাস্থল", details.location);

        phone = details.contactPhone;

    } else if (type === "lost_found") {
        title = "🔎 হারানো / পাওয়া সংক্রান্ত তথ্য";

        addDetailRow(rows, "নোটিশের ধরন", details.status);
        addDetailRow(rows, "বস্তু / বিবরণ", details.item);
        addDetailRow(rows, "স্থান", details.location);

        phone = details.contactPhone;

    } else if (type === "app_update") {
        title = "📲 অ্যাপ আপডেটের তথ্য";

        addDetailRow(rows, "নতুন ভার্সন", details.appVersion);
        addDetailRow(rows, "আপডেটের বিবরণ", details.updateNotes);

    } else {
        // General, awareness and other notices.
        addDetailRow(rows, "বিভাগ", getCategory(type).label);
    }

    if (rows.children.length > 0) {
        heading.textContent = title || "বিস্তারিত তথ্য";
        infoBox.style.display = "block";
    }

    const safePhone = getSafePhone(phone);

    if (safePhone) {
        callButton.href = "tel:" + safePhone;
        callButton.style.display = "block";
    }

    const normalUrl = getSafeTargetUrl(
        data.targetUrl || data.url
    );

    const updateUrl = getSafeTargetUrl(
        details.updateUrl
    );

    if (type === "app_update" && updateUrl) {
        updateButton.href = updateUrl;
        updateButton.style.display = "block";
    }

    if (normalUrl) {
        linkButton.href = normalUrl;
        linkButton.style.display = "block";
    } else if (type === "app_update" && updateUrl) {
        // The update button already provides the destination.
        linkButton.style.display = "none";
    }
}


// =========================================
// SHOW NOTIFICATION DETAIL
// =========================================

function showNotificationDetail(id) {
    const data = currentNotifications.get(id);

    if (!data || !createDetailPanel()) return;

    const categoryElement =
        detailPanel.querySelector("#notificationDetailCategory");

    const title =
        detailPanel.querySelector("#notificationDetailTitle");

    const body =
        detailPanel.querySelector("#notificationDetailBody");

    const date =
        detailPanel.querySelector("#notificationDetailDate");

    const config = getCategory(data.type);

    categoryElement.textContent =
        config.icon + " " + config.label;

    categoryElement.style.color = config.color;
    categoryElement.style.background = config.background;

    title.textContent = data.title || "Smart Pekua";

    body.textContent =
        data.body || "নতুন আপডেট প্রকাশ হয়েছে।";

    renderCategoryDetails(data);

    const createdDate = data.createdAt?.toDate
        ? data.createdAt.toDate()
        : null;

    date.textContent = createdDate
        ? "📅 " + createdDate.toLocaleString("bn-BD")
        : "📅 সাম্প্রতিক";

    if (list) list.style.display = "none";

    detailPanel.style.display = "block";

    // Restart entrance animation.
    detailPanel.style.animation = "none";
    void detailPanel.offsetWidth;
    detailPanel.style.animation = "";

    detailPanel.scrollTop = 0;
}


// =========================================
// BACK TO NOTIFICATION LIST
// =========================================

function showNotificationList() {
    if (list) list.style.display = "";

    if (detailPanel) {
        detailPanel.style.display = "none";
    }
}


// =========================================
// WEB FOREGROUND PUSH
// =========================================

if (messaging && !nativeAndroid) {
    onMessage(messaging, async (payload) => {

        const title =
            payload.data?.title ||
            payload.notification?.title ||
            "Smart Pekua";

        const body =
            payload.data?.body ||
            payload.notification?.body ||
            "নতুন একটি আপডেট প্রকাশ হয়েছে।";

        const url =
            payload.data?.url ||
            payload.data?.targetUrl ||
            "/";

        try {
            const registration =
                await navigator.serviceWorker.ready;

            if (Notification.permission === "granted") {
                await registration.showNotification(
                    title,
                    {
                        body,
                        icon: "/images/icon-192.png",
                        badge: "/images/icon-192.png",
                        data: {
                            url,
                            notificationId:
                                payload.data?.notificationId || "",
                            targetUrl:
                                payload.data?.targetUrl || "",
                            type:
                                payload.data?.type || "general"
                        }
                    }
                );
            }

        } catch (error) {
            console.warn(
                "Could not show foreground notification:",
                error
            );
        }
    });
}


// =========================================
// IN-APP NOTIFICATION FEED
// =========================================

if (list) {
    addNotificationStyles();
    createDetailPanel();

    const q = query(
        collection(db, "notifications"),
        orderBy("createdAt", "desc"),
        limit(50)
    );

    onSnapshot(
        q,
        (snapshot) => {

            currentNotifications.clear();
            list.replaceChildren();

            const activeNotifications = [];

            snapshot.forEach((item) => {
                const data = item.data();
                const id = item.id;

                currentNotifications.set(id, data);

                // Resolved notices remain in admin history.
                if (data.status === "resolved") {
                    return;
                }

                activeNotifications.push({
                    id,
                    data
                });
            });

            const visibleNotifications =
                activeNotifications.slice(0, 15);

            if (visibleNotifications.length === 0) {
                const empty = document.createElement("p");

                empty.textContent =
                    "এখন কোনো সক্রিয় নোটিফিকেশন নেই।";

                empty.style.cssText =
                    "padding:20px;text-align:center;color:#718078;";

                list.append(empty);

            } else {

                visibleNotifications.forEach(({ id, data }, index) => {

                    const config = getCategory(data.type);

                    const card =
                        document.createElement("div");

                    card.className = "sp-notice-card";
                    card.dataset.notificationId = id;
                    card.setAttribute("role", "button");
                    card.setAttribute("tabindex", "0");

                    card.style.animationDelay =
                        Math.min(index * 40, 400) + "ms";

                    const icon =
                        document.createElement("div");

                    icon.className = "sp-notice-icon";
                    icon.textContent = config.icon;
                    icon.style.color = config.color;
                    icon.style.background = config.background;

                    const content =
                        document.createElement("div");

                    content.className = "sp-notice-content";

                    const category =
                        document.createElement("span");

                    category.className = "sp-notice-category";
                    category.textContent = config.label;
                    category.style.color = config.color;
                    category.style.background = config.background;

                    const heading =
                        document.createElement("h3");

                    heading.textContent =
                        data.title || "Smart Pekua";

                    const paragraph =
                        document.createElement("p");

                    paragraph.textContent =
                        data.body || "নতুন আপডেট প্রকাশ হয়েছে।";

                    const time =
                        document.createElement("span");

                    time.className = "sp-notice-time";

                    const date = data.createdAt?.toDate
                        ? data.createdAt.toDate()
                        : null;

                    time.textContent = date
                        ? date.toLocaleString("bn-BD")
                        : "সাম্প্রতিক";

                    content.append(
                        category,
                        heading,
                        paragraph,
                        time
                    );

                    card.append(icon, content);

                    function openDetail() {
                        showNotificationDetail(id);
                    }

                    card.addEventListener("click", openDetail);

                    card.addEventListener("keydown", (event) => {
                        if (
                            event.key === "Enter" ||
                            event.key === " "
                        ) {
                            event.preventDefault();
                            openDetail();
                        }
                    });

                    list.append(card);
                });
            }

            // Open a specific notification after a push tap.
            const params = new URLSearchParams(location.search);
            const requestedId = params.get("notificationId");

            if (
                requestedId &&
                currentNotifications.has(requestedId)
            ) {
                if (notifyButton) {
                    notifyButton.click();
                }

                showNotificationDetail(requestedId);

                params.delete("notificationId");

                const cleanQuery = params.toString();

                const cleanUrl =
                    location.pathname +
                    (cleanQuery ? "?" + cleanQuery : "") +
                    location.hash;

                history.replaceState({}, "", cleanUrl);
            }
        },
        (error) => {
            console.warn(
                "Notification feed unavailable:",
                error
            );
        }
    );
}
