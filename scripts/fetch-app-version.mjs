
import fs from "node:fs";
import path from "node:path";

const PROJECT_ID = "smart-pekua-abb44";

const FIRESTORE_URL =
  `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/app_settings/version`;

const OUTPUT_FILE = path.join(
  process.cwd(),
  "www",
  "version.json"
);

// =========================================
// FIRESTORE FIELD READER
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

  if (field.arrayValue !== undefined) {
    return (field.arrayValue.values || []).map(value => {
      if (value.stringValue !== undefined) {
        return value.stringValue;
      }

      if (value.integerValue !== undefined) {
        return Number(value.integerValue);
      }

      return null;
    }).filter(value => value !== null);
  }

  return undefined;
}

// =========================================
// VERSION VALIDATION
// =========================================

function isValidVersion(version) {
  return /^\d+\.\d+\.\d+$/.test(String(version || ""));
}

function compareVersions(a, b) {
  const first = String(a).split(".").map(Number);
  const second = String(b).split(".").map(Number);

  for (let i = 0; i < 3; i++) {
    if (first[i] > second[i]) return 1;
    if (first[i] < second[i]) return -1;
  }

  return 0;
}

// =========================================
// FETCH FIRESTORE VERSION
// =========================================

async function main() {
  console.log("Fetching Smart Pekua app version...");

  const response = await fetch(FIRESTORE_URL);

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Firestore request failed (${response.status}): ${errorText}`
    );
  }

  const document = await response.json();
  const fields = document.fields || {};

  const versionName = String(
    getField(fields, "versionName") || ""
  ).trim();

  const versionCode = Number(
    getField(fields, "versionCode")
  );

  const minimumVersionName = String(
    getField(fields, "minimumVersionName") || ""
  ).trim();

  const minimumVersionCode = Number(
    getField(fields, "minimumVersionCode") ?? 0
  );

  const forceUpdate =
    getField(fields, "forceUpdate") === true;

  const apkUrl = String(
    getField(fields, "apkUrl") || ""
  ).trim();

  const releaseNotes =
    getField(fields, "releaseNotes");

  // =========================================
  // VALIDATE DATA
  // =========================================

  if (!isValidVersion(versionName)) {
    throw new Error("Invalid Firestore versionName.");
  }

  if (!Number.isInteger(versionCode) || versionCode < 1) {
    throw new Error("Invalid Firestore versionCode.");
  }

  if (!isValidVersion(minimumVersionName)) {
    throw new Error("Invalid minimumVersionName.");
  }

  if (
    !Number.isInteger(minimumVersionCode) ||
    minimumVersionCode < 0
  ) {
    throw new Error("Invalid minimumVersionCode.");
  }

  if (compareVersions(minimumVersionName, versionName) > 0) {
    throw new Error(
      "Minimum version cannot be greater than latest version."
    );
  }

  if (
    minimumVersionCode > 0 &&
    minimumVersionCode > versionCode
  ) {
    throw new Error(
      "Minimum versionCode cannot exceed latest versionCode."
    );
  }

  let parsedUrl;

  try {
    parsedUrl = new URL(apkUrl);
  } catch {
    throw new Error("Invalid APK download URL.");
  }

  if (parsedUrl.protocol !== "https:") {
    throw new Error("APK URL must use HTTPS.");
  }

  if (
    releaseNotes !== undefined &&
    !Array.isArray(releaseNotes)
  ) {
    throw new Error("releaseNotes must be an array.");
  }

  // =========================================
  // BUILD OUTPUT
  // =========================================

  const output = {
    latest: versionName,
    versionCode,
    minimum: minimumVersionName,
    minimumVersionCode,
    force: forceUpdate,
    apkUrl,
    notes: releaseNotes || []
  };

  // =========================================
  // WRITE VERSION JSON
  // =========================================

  fs.mkdirSync(path.dirname(OUTPUT_FILE), {
    recursive: true
  });

  fs.writeFileSync(
    OUTPUT_FILE,
    JSON.stringify(output, null, 2) + "\n",
    "utf8"
  );

  console.log("Smart Pekua version information generated.");
  console.log(`Latest Version: ${versionName}`);
  console.log(`Version Code: ${versionCode}`);
  console.log(`Minimum Version: ${minimumVersionName}`);
  console.log(`Force Update: ${forceUpdate}`);
  console.log(`Output: ${OUTPUT_FILE}`);
}

main().catch(error => {
  console.error("Version fetch failed:");
  console.error(error);
  process.exit(1);
});
