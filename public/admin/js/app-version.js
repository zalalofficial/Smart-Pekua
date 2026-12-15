
import { auth, db } from "../../js/firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

import {
    doc,
    getDoc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const versionRef = doc(db, "app_settings", "version");

const versionForm = document.getElementById("versionForm");
const currentVersion = document.getElementById("currentVersion");
const saveVersionBtn = document.getElementById("saveVersionBtn");
const statusMessage = document.getElementById("versionStatusMessage");

const versionNameInput = document.getElementById("versionName");
const versionCodeInput = document.getElementById("versionCode");
const apkUrlInput = document.getElementById("apkUrl");
const releaseNotesInput = document.getElementById("releaseNotes");

const minimumVersionNameInput = document.getElementById("minimumVersionName");
const minimumVersionCodeInput = document.getElementById("minimumVersionCode");

const forceUpdateInput = document.getElementById("forceUpdate");
const versionStatusInput = document.getElementById("versionStatus");

let currentUser = null;
let existingVersionCode = 0;
let adminVerified = false;


// ========================================
// STATUS MESSAGE
// ========================================

function showStatus(message, type = "success") {
    statusMessage.textContent = message;
    statusMessage.className = "version-status " + type;
}


// ========================================
// RELEASE NOTES CONVERSION
// ========================================

function parseReleaseNotes(value) {
    if (Array.isArray(value)) {
        return value
            .map(item => String(item).trim())
            .filter(Boolean);
    }

    if (typeof value === "string") {
        return value
            .split(/\r?\n/)
            .map(item => item.trim())
            .filter(Boolean);
    }

    return [];
}


// ========================================
// DISPLAY CURRENT VERSION
// ========================================

function displayCurrentVersion(data) {

    if (!data) {
        currentVersion.textContent =
            "এখনো কোনো অ্যাপ ভার্সন প্রকাশ করা হয়নি।";
        return;
    }

    const notes = parseReleaseNotes(data.releaseNotes);

    currentVersion.textContent =
        `প্রকাশিত ভার্সন: ${data.versionName || "তথ্য নেই"}\n` +
        `Version Code: ${data.versionCode ?? "তথ্য নেই"}\n` +
        `Minimum Supported Version: ${data.minimumVersionName || "তথ্য নেই"}\n` +
        `Minimum Supported Code: ${data.minimumVersionCode ?? 0}\n` +
        `আপডেটের ধরন: ${data.forceUpdate === true ? "বাধ্যতামূলক" : "সাধারণ"}\n` +
        `APK Link: ${data.apkUrl || "দেওয়া হয়নি"}\n\n` +
        `আপডেট বিবরণ:\n${notes.length ? notes.map(item => "• " + item).join("\n") : "কোনো বিবরণ দেওয়া হয়নি।"}`;
}


// ========================================
// LOAD EXISTING VERSION
// ========================================

async function loadVersion() {

    try {

        const snapshot = await getDoc(versionRef);

        if (!snapshot.exists()) {
            existingVersionCode = 0;
            displayCurrentVersion(null);
            return;
        }

        const data = snapshot.data();

        existingVersionCode = Number(data.versionCode) || 0;

        versionNameInput.value = data.versionName || "";
        versionCodeInput.value = data.versionCode ?? "";
        apkUrlInput.value = data.apkUrl || "";

        releaseNotesInput.value =
            parseReleaseNotes(data.releaseNotes).join("\n");

        minimumVersionNameInput.value =
            data.minimumVersionName || "1.0.0";

        minimumVersionCodeInput.value =
            data.minimumVersionCode ?? 1;

        forceUpdateInput.checked = data.forceUpdate === true;

        versionStatusInput.value =
            data.forceUpdate === true ? "forced" : "optional";

        displayCurrentVersion(data);

    } catch (error) {

        console.error("Version loading error:", error);

        currentVersion.textContent =
            "ভার্সনের তথ্য লোড করা যায়নি। Firebase Rules ও Admin অনুমতি পরীক্ষা করো।";
    }
}


// ========================================
// ADMIN AUTHENTICATION
// ========================================

onAuthStateChanged(auth, async (user) => {

    if (!user) {
        window.location.href = "login.html";
        return;
    }

    currentUser = user;

    try {

        const adminRef = doc(db, "admins", user.uid);
        const adminSnapshot = await getDoc(adminRef);

        if (!adminSnapshot.exists()) {

            currentVersion.textContent =
                "এই পেজ ব্যবহারের জন্য তোমার Admin অনুমতি নেই।";

            versionForm.style.display = "none";
            return;
        }

        const adminData = adminSnapshot.data();

        const allowedRoles = [
            "admin",
            "super-admin",
            "super_admin",
            "superadmin"
        ];

        if (!allowedRoles.includes(adminData.role)) {

            currentVersion.textContent =
                "এই পেজ ব্যবহারের জন্য তোমার Admin অনুমতি নেই।";

            versionForm.style.display = "none";
            return;
        }

        adminVerified = true;

        await loadVersion();

    } catch (error) {

        console.error("Admin verification error:", error);

        currentVersion.textContent =
            "Admin যাচাই করা যায়নি। Firebase Rules ও Admin Account পরীক্ষা করো।";
    }
});


// ========================================
// SAVE NEW VERSION
// ========================================

versionForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (!adminVerified || !currentUser) {
        showStatus("Admin অনুমতি যাচাই হয়নি।", "error");
        return;
    }

    const versionName = versionNameInput.value.trim();
    const versionCode = Number(versionCodeInput.value);
    const apkUrl = apkUrlInput.value.trim();

    const releaseNotes = parseReleaseNotes(
        releaseNotesInput.value
    );

    const minimumVersionName =
        minimumVersionNameInput.value.trim();

    const minimumVersionCode =
        Number(minimumVersionCodeInput.value);

    const forceUpdate =
        forceUpdateInput.checked ||
        versionStatusInput.value === "forced";


    // Version name validation

    if (!/^\d+\.\d+\.\d+$/.test(versionName)) {
        showStatus("সঠিক ভার্সন নাম লিখো। উদাহরণ: 1.0.9", "error");
        return;
    }


    // Version code validation

    if (!Number.isInteger(versionCode) || versionCode < 1) {
        showStatus("সঠিক Version Code লিখো।", "error");
        return;
    }


    // Prevent version downgrade

    if (versionCode <= existingVersionCode) {
        showStatus(
            `নতুন Version Code আগের (${existingVersionCode}) থেকে বেশি হতে হবে।`,
            "error"
        );
        return;
    }


    // APK URL validation

    let parsedUrl;

    try {
        parsedUrl = new URL(apkUrl);
    } catch {
        showStatus("সঠিক APK Download Link লিখো।", "error");
        return;
    }

    if (parsedUrl.protocol !== "https:") {
        showStatus("নিরাপত্তার জন্য HTTPS Download Link ব্যবহার করো।", "error");
        return;
    }


    // Release notes validation

    if (!releaseNotes.length) {
        showStatus("অন্তত একটি আপডেট বিবরণ লিখো।", "error");
        return;
    }


    // Minimum version validation

    if (!/^\d+\.\d+\.\d+$/.test(minimumVersionName)) {
        showStatus(
            "সঠিক Minimum Version Name লিখো। উদাহরণ: 1.0.0",
            "error"
        );
        return;
    }

    if (
        !Number.isInteger(minimumVersionCode) ||
        minimumVersionCode < 0 ||
        minimumVersionCode > versionCode
    ) {
        showStatus(
            "Minimum Supported Version Code অবশ্যই ০ থেকে নতুন Version Code-এর মধ্যে হতে হবে।",
            "error"
        );
        return;
    }


    // Prepare Firestore data

    const versionData = {
        versionName,
        versionCode,
        minimumVersionName,
        minimumVersionCode,
        forceUpdate,
        apkUrl,
        releaseNotes,

        updatedAt: serverTimestamp(),
        updatedBy: currentUser.email || currentUser.uid
    };


    saveVersionBtn.disabled = true;
    saveVersionBtn.textContent = "⏳ সংরক্ষণ হচ্ছে...";

    try {

        await setDoc(
            versionRef,
            versionData,
            { merge: true }
        );

        existingVersionCode = versionCode;

        displayCurrentVersion({
            ...versionData,
            updatedAt: new Date()
        });

        showStatus(
            "✅ নতুন অ্যাপ ভার্সনের তথ্য সফলভাবে Firestore-এ প্রকাশ ও সংরক্ষণ হয়েছে।",
            "success"
        );

    } catch (error) {

        console.error("Version saving error:", error);

        showStatus(
            "❌ সংরক্ষণ করা যায়নি। Firebase Rules, Admin Role এবং ইন্টারনেট সংযোগ পরীক্ষা করো।",
            "error"
        );

    } finally {

        saveVersionBtn.disabled = false;
        saveVersionBtn.textContent = "💾 ভার্সন তথ্য প্রকাশ ও সংরক্ষণ";

    }

});
