// =========================================
// SMART PEKUA
// Update Checker (নতুন ভার্শনের পপ-আপ)
// =========================================

(function () {

"use strict";

// ---------- সেটিং ----------

// এই অ্যাপের বর্তমান ভার্শন (প্রতি রিলিজে এখানে বদলাবেন)
const APP_VERSION = "1.0.5";

// "apk" = নতুন APK ডাউনলোড হবে | "web" = ক্যাশ মুছে পেজ রিফ্রেশ হবে
const UPDATE_MODE = "apk";

// GitHub এ রাখা version.json এর ঠিকানা
const VERSION_URL =
    "https://raw.githubusercontent.com/zalalofficial/Smart-Pekua/refs/heads/main/version.json";

// "পরে" চাপলে এতক্ষণ আর পপ-আপ আসবে না (মিলিসেকেন্ড)
const SKIP_DURATION = 24 * 60 * 60 * 1000;

window.APP_VERSION = APP_VERSION;


// ---------- ভার্শন তুলনা ----------
// -1 = a পুরনো, 0 = সমান, 1 = a নতুন

function compareVersions(a, b) {

    const x = String(a).split(".").map(n => parseInt(n, 10) || 0);
    const y = String(b).split(".").map(n => parseInt(n, 10) || 0);

    const length = Math.max(x.length, y.length);

    for (let i = 0; i < length; i++) {

        const p = x[i] || 0;
        const q = y[i] || 0;

        if (p < q) return -1;
        if (p > q) return 1;

    }

    return 0;

}


// ---------- "পরে" মনে রাখা ----------

function recentlySkipped(version) {

    try {

        const saved = JSON.parse(localStorage.getItem("updateSkipped"));

        return (
            saved &&
            saved.version === version &&
            Date.now() - saved.time < SKIP_DURATION
        );

    } catch (e) {

        return false;

    }

}

function rememberSkip(version) {

    try {

        localStorage.setItem(
            "updateSkipped",
            JSON.stringify({ version, time: Date.now() })
        );

    } catch (e) {}

}


// ---------- আপডেট চালু করা ----------

// ডাউনলোড শুরু হলে পপ-আপের ভেতরের লেখা বদলে নির্দেশনা দেখানো
function showDownloadStarted(info, overlay, force) {

    const box = overlay.querySelector(".update-box");

    box.innerHTML = `
        <div class="update-icon">⬇️</div>
        <h2>ডাউনলোড শুরু হয়েছে</h2>
        <p class="update-ver">
            ডাউনলোড শেষ হলে নোটিফিকেশন বা ডাউনলোড ফোল্ডার থেকে
            APK ফাইলটি খুলে <b>Install</b> চাপুন।
        </p>
    `;

    const retryBtn = document.createElement("button");

    retryBtn.type = "button";

    retryBtn.textContent = "আবার ডাউনলোড করুন";

    retryBtn.addEventListener("click", () => {
        window.location.href = info.apkUrl;
    });

    if (force) {

        // বাধ্যতামূলক আপডেটে বন্ধ করার বাটন নেই
        retryBtn.className = "update-now";

        box.appendChild(retryBtn);

        return;

    }

    const okBtn = document.createElement("button");

    okBtn.type = "button";
    okBtn.className = "update-now";
    okBtn.textContent = "ঠিক আছে";

    okBtn.addEventListener("click", () => overlay.remove());

    retryBtn.className = "update-later";

    box.appendChild(okBtn);
    box.appendChild(retryBtn);

}

async function startUpdate(info, button, overlay, force) {

    button.disabled = true;

    if (UPDATE_MODE === "apk" && info.apkUrl) {

        window.location.href = info.apkUrl;

        showDownloadStarted(info, overlay, force);

        return;

    }

    // web মোড: পুরনো ক্যাশ ও service worker মুছে রিলোড
    button.textContent = "⏳ আপডেট হচ্ছে...";

    try {

        if ("serviceWorker" in navigator) {

            const registrations =
                await navigator.serviceWorker.getRegistrations();

            await Promise.all(registrations.map(r => r.unregister()));

        }

        if (window.caches) {

            const keys = await caches.keys();

            await Promise.all(keys.map(k => caches.delete(k)));

        }

    } catch (e) {

        console.warn("Cache clear failed:", e);

    }

    window.location.reload();

}


// ---------- পপ-আপ ----------

function showUpdateDialog(info, force) {

    if (document.getElementById("updateOverlay")) return;

    const style = document.createElement("style");

    style.textContent = `
        #updateOverlay {
            position: fixed;
            inset: 0;
            z-index: 99999;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            background: rgba(15, 23, 42, 0.6);
        }
        .update-box {
            width: 100%;
            max-width: 340px;
            padding: 24px 20px 20px;
            text-align: center;
            color: #1F2933;
            background: #fff;
            border-radius: 24px;
            box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
            font-family: inherit;
        }
        .update-icon { font-size: 44px; line-height: 1.2; }
        .update-box h2 { margin: 8px 0 4px; font-size: 20px; }
        .update-ver { margin: 0 0 12px; font-size: 14px; color: #64748B; }
        .update-notes {
            margin: 0 0 16px;
            padding: 12px 12px 12px 30px;
            text-align: left;
            font-size: 14px;
            line-height: 1.7;
            background: #EEF5FD;
            border-radius: 12px;
        }
        .update-now, .update-later {
            display: block;
            width: 100%;
            min-height: 48px;
            font-family: inherit;
            font-size: 16px;
            font-weight: 700;
            border: none;
            border-radius: 999px;
            cursor: pointer;
        }
        .update-now { color: #fff; background: #1E88E5; }
        .update-now:disabled { opacity: 0.7; }
        .update-later {
            margin-top: 8px;
            color: #64748B;
            background: transparent;
        }
    `;

    document.head.appendChild(style);


    const overlay = document.createElement("div");

    overlay.id = "updateOverlay";

    overlay.innerHTML = `
        <div class="update-box" role="dialog" aria-modal="true"
             aria-labelledby="updateTitle">

            <div class="update-icon">🚀</div>

            <h2 id="updateTitle">নতুন ভার্শন এসেছে</h2>

            <p class="update-ver"></p>

            <ul class="update-notes" hidden></ul>

            <button type="button" class="update-now">🚀 Update Now</button>

            ${force ? "" : `<button type="button" class="update-later">পরে</button>`}

        </div>
    `;

    // সার্ভার থেকে আসা লেখা textContent দিয়ে বসানো হচ্ছে (নিরাপদ)
    overlay.querySelector(".update-ver").textContent =
        `v${APP_VERSION} → v${info.latest}`;

    const notes = Array.isArray(info.notes) ? info.notes : [];

    if (notes.length) {

        const list = overlay.querySelector(".update-notes");

        list.hidden = false;

        notes.forEach(text => {
            const li = document.createElement("li");
            li.textContent = text;
            list.appendChild(li);
        });

    }

    document.body.appendChild(overlay);


    const nowBtn = overlay.querySelector(".update-now");

    nowBtn.addEventListener("click", () => startUpdate(info, nowBtn, overlay, force));

    const laterBtn = overlay.querySelector(".update-later");

    if (laterBtn) {

        laterBtn.addEventListener("click", () => {
            rememberSkip(info.latest);
            overlay.remove();
        });

    }

}


// ---------- আপডেট আছে কিনা দেখা ----------

async function checkForUpdate() {

    if (!navigator.onLine) return;

    try {

        const response = await fetch(
            `${VERSION_URL}?t=${Date.now()}`,
            { cache: "no-store" }
        );

        if (!response.ok) {
            console.warn("[Update] version.json পাওয়া যায়নি, HTTP", response.status);
            return;
        }

        const info = await response.json();

        console.log("[Update] অ্যাপ:", APP_VERSION, "| সর্বশেষ:", info.latest);

        if (!info.latest) return;

        if (compareVersions(APP_VERSION, info.latest) >= 0) return;

        // force = সবার জন্য বাধ্যতামূলক, minimum = এর চেয়ে পুরনো ভার্শনের জন্য বাধ্যতামূলক
        const force =
            info.force === true ||
            (info.minimum && compareVersions(APP_VERSION, info.minimum) < 0);

        if (!force && recentlySkipped(info.latest)) return;

        showUpdateDialog(info, force);

    } catch (error) {

        console.warn("Update check failed:", error);

    }

}

window.addEventListener("load", checkForUpdate);

})();
