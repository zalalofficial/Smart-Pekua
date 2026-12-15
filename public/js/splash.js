
/* =========================================
   SMART PEKUA
   Premium Splash Loading + App Version
========================================= */

(() => {
    "use strict";

    const progressBar =
        document.getElementById("progressBar");

    const loadingPercent =
        document.getElementById("loadingPercent");

    const loadingText =
        document.getElementById("loadingText");

    const versionElement =
        document.getElementById("splashVersion");

    let progress = 0;

    const loadingMessages = [
        "লোড হচ্ছে...",
        "তথ্য প্রস্তুত করা হচ্ছে...",
        "সেবাসমূহ প্রস্তুত হচ্ছে...",
        "প্রায় শেষ...",
        "প্রস্তুত!"
    ];

    // =====================================
    // LOAD CURRENT APP VERSION
    // =====================================

    async function loadAppVersion() {

        if (!versionElement) return;

        try {

            const response = await fetch(
                "version.json?t=" + Date.now(),
                { cache: "no-store" }
            );

            if (!response.ok) {
                throw new Error("Version file unavailable");
            }

            const data = await response.json();

            const version =
                data.latest ||
                data.versionName ||
                data.version;

            if (version) {
                versionElement.textContent = version;
            } else {
                versionElement.textContent = "1.0.6";
            }

        } catch (error) {

            versionElement.textContent = "1.0.6";

            console.warn(
                "App version could not be loaded:",
                error
            );
        }
    }

    loadAppVersion();

    // =====================================
    // LOADING PROGRESS
    // =====================================

    const timer = setInterval(() => {

        progress++;

        if (progressBar) {
            progressBar.style.width = progress + "%";
        }

        if (loadingPercent) {
            loadingPercent.textContent =
                progress + "%";
        }

        if (loadingText) {

            if (progress < 30) {
                loadingText.textContent =
                    loadingMessages[0];

            } else if (progress < 55) {
                loadingText.textContent =
                    loadingMessages[1];

            } else if (progress < 80) {
                loadingText.textContent =
                    loadingMessages[2];

            } else if (progress < 100) {
                loadingText.textContent =
                    loadingMessages[3];

            } else {
                loadingText.textContent =
                    loadingMessages[4];
            }
        }

        // Complete

        if (progress >= 100) {

            clearInterval(timer);

            setTimeout(() => {
                window.location.replace("index.html");
            }, 500);
        }

    }, 25);

})();
