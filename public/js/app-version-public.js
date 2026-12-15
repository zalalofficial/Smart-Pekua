
/* =========================================================
   SMART PEKUA - PUBLIC APP VERSION & UPDATE MANAGER
   Version source: Firestore / app_settings / version
   Firebase SDK: 12.16.0
========================================================= */

(() => {
    "use strict";

    const FIRESTORE_COLLECTION = "app_settings";
    const FIRESTORE_DOCUMENT = "version";

    const elements = {
        badge: document.getElementById("appVersionBadge"),
        latest: document.getElementById("latestVersionLabel"),
        footer: document.getElementById("footerAppVersion"),
        updateBtn: document.getElementById("updateBtn"),
        updateNowBtn: document.getElementById("updateNowBtn")
    };

    let versionData = null;
    let mandatoryUpdateActive = false;

    // =========================================
    // BASIC HELPERS
    // =========================================

    function safeText(value) {
        return String(value ?? "").trim();
    }

    function getVersionCode(value) {
        const number = Number(value);

        return Number.isSafeInteger(number) && number > 0
            ? number
            : 0;
    }

    function validApkUrl(value) {
        try {
            const url = new URL(value);

            return url.protocol === "https:"
                ? url.href
                : "";
        } catch {
            return "";
        }
    }

    function compareVersions(a, b) {
        const first = safeText(a).split(".").map(Number);
        const second = safeText(b).split(".").map(Number);

        for (
            let i = 0;
            i < Math.max(first.length, second.length);
            i++
        ) {
            const x = first[i] || 0;
            const y = second[i] || 0;

            if (x > y) return 1;
            if (x < y) return -1;
        }

        return 0;
    }

    // =========================================
    // SHOW VERSION LOAD ERROR
    // =========================================

    function showVersionError(error) {
        console.error(
            "Smart Pekua Version Manager Error:",
            error
        );

        const message = "ভার্সন পাওয়া যায়নি";

        if (elements.badge) {
            elements.badge.textContent = message;
        }

        if (elements.latest) {
            elements.latest.textContent = message;
        }

        if (elements.footer) {
            elements.footer.textContent = message;
        }
    }

    // =========================================
    // LOAD VERSION FROM FIRESTORE
    // =========================================

    async function loadVersionData() {

        console.log("Smart Pekua: Loading app version...");

        const firebaseModule = await import("./firebase.js");

        if (!firebaseModule.db) {
            throw new Error(
                "Firebase Firestore database (db) not exported."
            );
        }

        const firestoreModule = await import(
            "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js"
        );

        const versionRef = firestoreModule.doc(
            firebaseModule.db,
            FIRESTORE_COLLECTION,
            FIRESTORE_DOCUMENT
        );

        console.log(
            "Smart Pekua: Requesting app_settings/version..."
        );

        const snapshot = await firestoreModule.getDoc(versionRef);

        if (!snapshot.exists()) {
            throw new Error(
                "Firestore app_settings/version document not found."
            );
        }

        const data = snapshot.data();

        const versionName = safeText(data.versionName);
        const latestCode = getVersionCode(data.versionCode);
        const apkUrl = validApkUrl(data.apkUrl);

        if (!versionName) {
            throw new Error("Firestore versionName is missing.");
        }

        if (!latestCode) {
            throw new Error("Firestore versionCode is invalid.");
        }

        if (!apkUrl) {
            throw new Error("Firestore apkUrl is missing or invalid.");
        }

        const result = {
            latest: versionName,
            versionCode: latestCode,

            minimum: safeText(
                data.minimumVersionName || "1.0.0"
            ),

            minimumVersionCode: getVersionCode(
                data.minimumVersionCode
            ),

            force: data.forceUpdate === true,

            apkUrl,

            notes: Array.isArray(data.releaseNotes)
                ? data.releaseNotes
                    .map(safeText)
                    .filter(Boolean)
                : []
        };

        console.log(
            "Smart Pekua: Firestore version loaded:",
            result.latest,
            result.versionCode
        );

        return result;
    }

    // =========================================
    // UPDATE VERSION LABELS
    // =========================================

    function setVersionLabels(data) {

        if (elements.badge) {
            elements.badge.textContent = "v" + data.latest;
        }

        if (elements.latest) {
            elements.latest.textContent = data.latest;
        }

        if (elements.footer) {
            elements.footer.textContent = "v" + data.latest;
        }

        // Update card
        if (elements.updateBtn) {
            elements.updateBtn.style.cursor = "pointer";
            elements.updateBtn.setAttribute(
                "aria-label",
                "নতুন সংস্করণ ডাউনলোড করুন"
            );
        }

        // Update button
        if (elements.updateNowBtn) {
            elements.updateNowBtn.disabled = false;
        }
    }

    // =========================================
    // OPEN APK DOWNLOAD
    // =========================================

    function openApkDownload(event) {

        if (!versionData?.apkUrl) {
            if (event) event.preventDefault();

            alert(
                "দুঃখিত! আপডেট লিংক এখন পাওয়া যাচ্ছে না। পরে আবার চেষ্টা করুন।"
            );

            return;
        }

        if (event) {
            event.preventDefault();
            event.stopPropagation();
        }

        window.open(
            versionData.apkUrl,
            "_blank",
            "noopener,noreferrer"
        );
    }

    // =========================================
    // NATIVE APP INFORMATION
    // =========================================

    // =========================================
// NATIVE INSTALLED APP INFORMATION
// =========================================

async function getInstalledAppInfo() {
    try {
        const capacitor = window.Capacitor;

        if (
            !capacitor ||
            typeof capacitor.isNativePlatform !== "function" ||
            !capacitor.isNativePlatform()
        ) {
            return null;
        }

        if (
            !window.SmartPekuaNativeAppInfo ||
            typeof window.SmartPekuaNativeAppInfo.getInfo !== "function"
        ) {
            console.error("Native App Info Bridge is not available.");
            return null;
        }

        const info = await window.SmartPekuaNativeAppInfo.getInfo();

        if (!info) {
            return null;
        }

        const versionName = String(info.version || "").trim();
        const versionCode = Number(info.build);

        if (!versionName || !Number.isInteger(versionCode)) {
            console.error("Invalid installed app version information:", info);
            return null;
        }

        return {
            versionName,
            versionCode
        };

    } catch (error) {
        console.error("Unable to read installed app information:", error);
        return null;
    }
}

    // =========================================
    // MANDATORY UPDATE BACK PROTECTION
    // =========================================

    function activateMandatoryBackProtection() {

        if (mandatoryUpdateActive) return;

        mandatoryUpdateActive = true;

        try {
            history.pushState(
                { smartPekuaMandatoryUpdate: true },
                "",
                window.location.href
            );
        } catch (error) {
            console.warn(
                "Smart Pekua: History protection unavailable.",
                error
            );
        }

        window.addEventListener("popstate", () => {

            if (!mandatoryUpdateActive) return;

            try {
                history.pushState(
                    { smartPekuaMandatoryUpdate: true },
                    "",
                    window.location.href
                );
            } catch (error) {
                console.warn(error);
            }
        });

        window.addEventListener(
            "keydown",
            event => {
                if (
                    mandatoryUpdateActive &&
                    event.key === "Escape"
                ) {
                    event.preventDefault();
                    event.stopPropagation();
                }
            },
            true
        );
    }

    // =========================================
    // CREATE UPDATE POPUP
    // =========================================

    function createUpdatePopup(data, mandatory) {

        if (
            document.getElementById("spVersionUpdatePopup")
        ) {
            return;
        }

        const overlay = document.createElement("div");
        overlay.id = "spVersionUpdatePopup";

        Object.assign(overlay.style, {
            position: "fixed",
            inset: "0",
            zIndex: "999999",
            background: "rgba(0,0,0,0.72)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "18px",
            boxSizing: "border-box"
        });

        const card = document.createElement("div");

        Object.assign(card.style, {
            width: "100%",
            maxWidth: "420px",
            maxHeight: "90vh",
            overflowY: "auto",
            background: "#ffffff",
            color: "#18352a",
            borderRadius: "20px",
            padding: "25px 21px",
            boxSizing: "border-box",
            textAlign: "center",
            boxShadow: "0 15px 50px rgba(0,0,0,0.25)",
            fontFamily: "inherit"
        });

        const heading = document.createElement("h2");

        heading.textContent = mandatory
            ? "জরুরি আপডেট প্রয়োজন"
            : "নতুন আপডেট পাওয়া গেছে";

        Object.assign(heading.style, {
            margin: "0 0 12px",
            fontSize: "22px",
            color: "#075e3b"
        });

        const description = document.createElement("p");

        description.textContent = mandatory
            ? "অ্যাপটি ব্যবহার চালিয়ে যেতে নতুন সংস্করণ ইনস্টল করুন।"
            : "Smart Pekua-এর নতুন সংস্করণ এসেছে। নতুন সুবিধাগুলো পেতে আপডেট করুন।";

        Object.assign(description.style, {
            fontSize: "15px",
            lineHeight: "1.7",
            margin: "0 0 13px",
            color: "#45534b"
        });

        const version = document.createElement("div");

        version.textContent = "নতুন সংস্করণ: v" + data.latest;

        Object.assign(version.style, {
            fontSize: "17px",
            fontWeight: "700",
            color: "#075e3b",
            margin: "12px 0"
        });

        const notesTitle = document.createElement("div");

        notesTitle.textContent = "নতুন আপডেটে যা থাকছে";

        Object.assign(notesTitle.style, {
            textAlign: "left",
            fontWeight: "700",
            margin: "18px 0 8px",
            color: "#18352a"
        });

        const notesList = document.createElement("div");

        Object.assign(notesList.style, {
            textAlign: "left",
            fontSize: "14px",
            lineHeight: "1.7",
            color: "#45534b",
            marginBottom: "20px"
        });

        if (data.notes.length) {

            data.notes.forEach(note => {

                const item = document.createElement("div");

                item.textContent = "• " + note;
                item.style.marginBottom = "6px";

                notesList.appendChild(item);
            });

        } else {

            notesList.textContent =
                "বিভিন্ন উন্নয়ন ও প্রয়োজনীয় সংশোধন করা হয়েছে।";
        }

        const updateButton = document.createElement("a");

        updateButton.href = data.apkUrl;
        updateButton.target = "_blank";
        updateButton.rel = "noopener noreferrer";
        updateButton.textContent = "⬇️ এখনই আপডেট করুন";

        Object.assign(updateButton.style, {
            display: "block",
            width: "100%",
            padding: "14px 12px",
            boxSizing: "border-box",
            borderRadius: "12px",
            background: "#075e3b",
            color: "#ffffff",
            textDecoration: "none",
            fontWeight: "700",
            fontSize: "16px"
        });

        card.append(
            heading,
            description,
            version,
            notesTitle,
            notesList,
            updateButton
        );

        // Optional close button
        if (!mandatory) {

            const laterButton = document.createElement("button");

            laterButton.type = "button";
            laterButton.textContent = "পরে আপডেট করব";

            Object.assign(laterButton.style, {
                width: "100%",
                border: "0",
                background: "transparent",
                color: "#65736b",
                padding: "13px 10px 2px",
                marginTop: "8px",
                fontSize: "14px",
                cursor: "pointer"
            });

            laterButton.addEventListener("click", () => {
                overlay.remove();
            });

            card.appendChild(laterButton);

            overlay.addEventListener("click", event => {
                if (event.target === overlay) {
                    overlay.remove();
                }
            });

        } else {

            activateMandatoryBackProtection();
        }

        overlay.appendChild(card);
        document.body.appendChild(overlay);
    }

    // =========================================
    // CHECK FOR APP UPDATE
    // =========================================


async function checkForUpdate(data) {

    const installed = await getInstalledAppInfo();

    // Web/PWA-তে APK update popup দেখাবে না।
    if (!installed) return;

    const installedCode = installed.versionCode;
    const installedName = installed.versionName;

    const isOutdated =
        installedCode > 0
            ? installedCode < data.versionCode
            : compareVersions(
                installedName,
                data.latest
            ) < 0;

    if (!isOutdated) return;

    const belowMinimumByCode =
        data.minimumVersionCode > 0 &&
        installedCode > 0 &&
        installedCode < data.minimumVersionCode;

    const belowMinimumByName =
        installedCode <= 0 &&
        data.minimum &&
        compareVersions(
            installedName,
            data.minimum
        ) < 0;

    const mandatory =
        data.force ||
        belowMinimumByCode ||
        belowMinimumByName;

    createUpdatePopup(data, mandatory);
}
    // =========================================
    // INITIALIZE
    // =========================================

    async function initializeVersionManager() {

        try {

            versionData = await loadVersionData();

            // প্রথমে Version labels আপডেট
            setVersionLabels(versionData);

            // এরপর Native APK update check
            await checkForUpdate(versionData);

        } catch (error) {

            showVersionError(error);
        }
    }


    // =========================================
    // UPDATE BUTTON EVENTS
    // =========================================

    async function handleUpdateClick(event) {

        if (event) {
            event.preventDefault();
            event.stopPropagation();
        }

        if (!versionData) {
            alert("ভার্সনের তথ্য লোড হচ্ছে। একটু পরে চেষ্টা করুন।");
            return;
        }

        // Popup আগে থেকেই খোলা থাকলে নতুন করে খুলবে না।
        if (document.getElementById("spVersionUpdatePopup")) {
            return;
        }

        const installed = await getInstalledAppInfo();

        if (!installed) {
            alert("APK আপডেট সুবিধাটি Android অ্যাপে ব্যবহার করুন।");
            return;
        }

        const isOutdated =
            installed.versionCode > 0
                ? installed.versionCode < versionData.versionCode
                : compareVersions(
                    installed.versionName,
                    versionData.latest
                ) < 0;

        if (isOutdated) {

            const belowMinimumByCode =
                versionData.minimumVersionCode > 0 &&
                installed.versionCode > 0 &&
                installed.versionCode < versionData.minimumVersionCode;

            const belowMinimumByName =
                installed.versionCode <= 0 &&
                compareVersions(
                    installed.versionName,
                    versionData.minimum
                ) < 0;

            const mandatory =
                versionData.force ||
                belowMinimumByCode ||
                belowMinimumByName;

            createUpdatePopup(versionData, mandatory);

            return;
        }

        alert("✅ আপনি সর্বশেষ সংস্করণ ব্যবহার করছেন।");
    }

    if (elements.updateBtn) {

        elements.updateBtn.addEventListener(
            "click",
            handleUpdateClick
        );

        elements.updateBtn.addEventListener(
            "keydown",
            event => {

                if (
                    event.key === "Enter" ||
                    event.key === " "
                ) {
                    handleUpdateClick(event);
                }

            }
        );
    }

    // Update Now button parent card-এর click handler ব্যবহার করবে।
    // আলাদা download handler প্রয়োজন নেই।

    // =========================================
    // START VERSION MANAGER
    // =========================================

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initializeVersionManager,
            { once: true }
        );

    } else {

        initializeVersionManager();
    }

})();
