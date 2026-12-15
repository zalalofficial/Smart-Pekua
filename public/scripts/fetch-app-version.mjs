
import fs from "node:fs";
import path from "node:path";

const PROJECT_ID = "smart-pekua-abb44";

const FIRESTORE_URL =
    `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/app_settings/version`;

// =========================================
// FIELD READER
// =========================================

function getField(fields, name) {
    const field = fields?.[name];

    if (!field) return undefined;

    if (field.stringValue !== undefined) {
        return field.stringValue;
    }

    if (field.integerValue !== undefined) {
        return Number(field.integerValue);
    }

    if (field.doubleValue !== undefined) {
        return Number(field.doubleValue);
    }

    if (field.booleanValue !== undefined) {
        return field.booleanValue;
    }

    if (field.arrayValue) {
        return (field.arrayValue.values || []).map(item =>
            item.stringValue ?? ""
        );
    }

    return undefined;
}

// =========================================
// VALIDATION HELPERS
// =========================================

function isValidVersion(value) {
    return (
        typeof value === "string" &&
        /^\d+\.\d+\.\d+$/.test(value.trim())
    );
}

function compareVersions(a, b) {
    const first = a.split(".").map(Number);
    const second = b.split(".").map(Number);

    for (let i = 0; i < 3; i++) {
        if (first[i] > second[i]) return 1;
        if (first[i] < second[i]) return -1;
    }

    return 0;
}

function isValidHttpsUrl(value) {
    try {
        const url = new URL(value);

        return (
            url.protocol === "https:" &&
            Boolean(url.hostname)
        );
    } catch {
        return false;
    }
}

// =========================================
// MAIN
// =========================================

async function main() {

    console.log(
        "Firestore থেকে অ্যাপ ভার্সন সংগ্রহ করা হচ্ছে..."
    );

    const response = await fetch(FIRESTORE_URL);

    if (!response.ok) {

        const details = await response.text();

        throw new Error(
            `Firestore request failed (${response.status}): ${details}`
        );
    }

    const document = await response.json();
    const fields = document.fields || {};

    // =====================================
    // READ FIRESTORE DATA
    // =====================================

    const versionName = String(
        getField(fields, "versionName") || ""
    ).trim();

    const versionCode = getField(
        fields,
        "versionCode"
    );

    const minimumVersionName = String(
        getField(fields, "minimumVersionName") || "1.0.0"
    ).trim();

    const minimumVersionCode =
        getField(fields, "minimumVersionCode") ?? 0;

    const forceUpdate =
        getField(fields, "forceUpdate") === true;

    const apkUrl = String(
        getField(fields, "apkUrl") || ""
    ).trim();

    const releaseNotes =
        getField(fields, "releaseNotes") || [];

    // =====================================
    // VALIDATE VERSION NAME
    // =====================================

    if (!isValidVersion(versionName)) {
        throw new Error(
            "Firestore-এ versionName সঠিক নেই। উদাহরণ: 1.0.7"
        );
    }

    // =====================================
    // VALIDATE VERSION CODE
    // =====================================

    if (
        !Number.isSafeInteger(versionCode) ||
        versionCode < 1
    ) {
        throw new Error(
            "Firestore-এ versionCode সঠিক নেই।"
        );
    }

    // =====================================
    // VALIDATE MINIMUM VERSION
    // =====================================

    if (!isValidVersion(minimumVersionName)) {
        throw new Error(
            "Firestore-এ minimumVersionName সঠিক নেই।"
        );
    }

    if (
        compareVersions(
            minimumVersionName,
            versionName
        ) > 0
    ) {
        throw new Error(
            "minimumVersionName সর্বশেষ versionName-এর চেয়ে বড় হতে পারবে না।"
        );
    }

    if (
        !Number.isSafeInteger(minimumVersionCode) ||
        minimumVersionCode < 0 ||
        minimumVersionCode > versionCode
    ) {
        throw new Error(
            "Firestore-এ minimumVersionCode সঠিক নেই।"
        );
    }

    // =====================================
    // VALIDATE APK URL
    // =====================================

    if (!isValidHttpsUrl(apkUrl)) {
        throw new Error(
            "Firestore-এ বৈধ HTTPS APK download URL দেওয়া হয়নি।"
        );
    }

    // =====================================
    // VALIDATE RELEASE NOTES
    // =====================================

    if (!Array.isArray(releaseNotes)) {
        throw new Error(
            "Firestore-এর releaseNotes অবশ্যই Array হতে হবে।"
        );
    }

    const cleanReleaseNotes = releaseNotes
        .filter(item => typeof item === "string")
        .map(item => item.trim())
        .filter(Boolean);

    // =====================================
    // CREATE VERSION JSON
    // =====================================

    const versionData = {
        latest: versionName,
        versionCode: versionCode,
        minimum: minimumVersionName,
        minimumVersionCode: minimumVersionCode,
        force: forceUpdate,
        apkUrl: apkUrl,
        notes: cleanReleaseNotes
    };

    // =====================================
    // WRITE WWW/VERSION.JSON
    // =====================================

    const outputDirectory = path.resolve("www");

    fs.mkdirSync(outputDirectory, {
        recursive: true
    });

    const outputPath = path.join(
        outputDirectory,
        "version.json"
    );

    fs.writeFileSync(
        outputPath,
        JSON.stringify(versionData, null, 2) + "\n",
        "utf8"
    );

    // =====================================
    // BUILD LOG
    // =====================================

    console.log("");
    console.log("=================================");
    console.log(" SMART PEKUA VERSION INFORMATION");
    console.log("=================================");
    console.log(`Version Name: ${versionName}`);
    console.log(`Version Code: ${versionCode}`);
    console.log(`Minimum Version: ${minimumVersionName}`);
    console.log(`Minimum Version Code: ${minimumVersionCode}`);
    console.log(`Force Update: ${forceUpdate}`);
    console.log(`Release Notes: ${cleanReleaseNotes.length}`);
    console.log(`APK URL: ${apkUrl}`);
    console.log("");
    console.log("ভার্সন তথ্য সফলভাবে তৈরি হয়েছে:");
    console.log(outputPath);
    console.log("=================================");
}

// =========================================
// ERROR HANDLING
// =========================================

main().catch(error => {

    console.error("");
    console.error(
        "অ্যাপ ভার্সন সংগ্রহ ব্যর্থ:",
        error.message
    );

    process.exit(1);
});
