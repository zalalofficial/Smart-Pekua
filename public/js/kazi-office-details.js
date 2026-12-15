// =========================================
// SMART PEKUA
// Kazi Office Details
// Offline / Local JSON
// =========================================


// =========================================
// Elements
// =========================================

const loadingBox =
    document.getElementById("kaziDetailsLoading");

const detailsCard =
    document.getElementById("kaziDetailsCard");

const errorBox =
    document.getElementById("kaziDetailsError");

const officeImage =
    document.getElementById("kaziOfficeImage");

const kaziImage =
    document.getElementById("kaziImage");

const favoriteBtn =
    document.getElementById("kaziFavoriteBtn");

const kaziName =
    document.getElementById("kaziName");

const kaziPersonName =
    document.getElementById("kaziPersonName");

const kaziService =
    document.getElementById("kaziService");

const kaziAddress =
    document.getElementById("kaziAddress");

const kaziArea =
    document.getElementById("kaziArea");

const kaziTime =
    document.getElementById("kaziTime");

const kaziPhone =
    document.getElementById("kaziPhone");

const callBtn =
    document.getElementById("kaziCallBtn");

const mapBtn =
    document.getElementById("kaziMapBtn");


// =========================================
// Get ID
// =========================================

const params =
    new URLSearchParams(
        window.location.search
    );

const kaziId =
    params.get("id");


// =========================================
// Load Kazi Office
// =========================================

// =========================================
// Load Kazi Office (FIXED — no fetch, uses shared kaziOffices array)
// =========================================

function loadKaziOffice() {

    if (!kaziId) {

        showError();

        return;

    }

    try {

        // kaziOffices ভ্যারিয়েবলটা js/kazi-data.js থেকে আসছে
        // (এটা HTML-এ kazi-office-details.js-এর আগে লোড হতে হবে)

        if (typeof kaziOffices === "undefined") {

            throw new Error(
                "kaziOffices ডেটা পাওয়া যায়নি। js/kazi-data.js লোড হয়েছে কিনা চেক করুন।"
            );

        }

        const kazi =
            kaziOffices.find(
                item =>
                    String(item.id) ===
                    String(kaziId)
            );

        if (!kazi) {

            showError();

            return;

        }

        displayKaziOffice(kazi);

    } catch (error) {

        console.error(
            "Kazi Office Details Error:",
            error
        );

        showError();

    }

}


// =========================================
// Start
// =========================================

// =========================================
// Display Kazi Office
// =========================================

function displayKaziOffice(kazi) {


    // =====================================
    // Office Image
    // =====================================

    if (officeImage) {

        officeImage.src =
            kazi.officeImage ||
            "images/avatar.png";


        officeImage.onerror =
            function () {

                this.src =
                    "images/avatar.png";

            };

    }


    // =====================================
    // Kazi Image
    // =====================================

    if (kaziImage) {

        kaziImage.src =
            kazi.kaziImage ||
            "images/avatar.png";


        kaziImage.onerror =
            function () {

                this.src =
                    "images/avatar.png";

            };

    }


    // =====================================
    // Office Name
    // =====================================

    if (kaziName) {

        kaziName.textContent =
            kazi.name ||
            "কাজী অফিস";

    }


    // =====================================
    // Kazi Name
    // =====================================

    if (kaziPersonName) {

        kaziPersonName.textContent =
            kazi.kaziName ||
            "কাজীর নাম উল্লেখ নেই";

    }


    // =====================================
    // Service
    // =====================================

    if (kaziService) {

        kaziService.textContent =
            kazi.service ||
            "বিবাহ ও তালাক রেজিস্ট্রেশন";

    }


    // =====================================
    // Address
    // =====================================

    if (kaziAddress) {

        kaziAddress.textContent =
            kazi.address ||
            "ঠিকানা উল্লেখ নেই";

    }


    // =====================================
    // Area
    // =====================================

    if (kaziArea) {

        kaziArea.textContent =
            kazi.area ||
            "এলাকা উল্লেখ নেই";

    }


    // =====================================
    // Time
    // =====================================

    if (kaziTime) {

        kaziTime.textContent =
            kazi.time ||
            "সময় উল্লেখ নেই";

    }


    // =====================================
    // Phone
    // =====================================

    if (kaziPhone) {

        kaziPhone.textContent =
            kazi.phone ||
            "মোবাইল নম্বর উল্লেখ নেই";

    }


    // =====================================
    // Call Button
    // =====================================

    if (callBtn) {

        if (kazi.phone) {

            callBtn.href =
                "tel:" + kazi.phone;

            callBtn.style.display =
                "flex";

        } else {

            callBtn.style.display =
                "none";

        }

    }


    // =====================================
    // Map Button
    // =====================================

    if (mapBtn) {

        if (kazi.map) {

            mapBtn.href =
                kazi.map;

            mapBtn.style.display =
                "flex";

        } else {

            mapBtn.style.display =
                "none";

        }

    }


    // =====================================
    // Favorite
    // =====================================

    setupFavorite(kazi);


    // =====================================
    // Show Details
    // =====================================

    if (loadingBox) {

        loadingBox.style.display =
            "none";

    }


    if (errorBox) {

        errorBox.style.display =
            "none";

    }


    if (detailsCard) {

        detailsCard.style.display =
            "block";

    }

}


// =========================================
// Favorite
// =========================================

function setupFavorite(kazi) {

    if (!favoriteBtn) {

        return;

    }


    // Initial icon

    if (
        typeof isFavorite ===
        "function"
    ) {

        favoriteBtn.textContent =
            isFavorite(kazi.id)
                ? "❤️"
                : "🤍";

    }


    // Click

    favoriteBtn.onclick =
        function () {


            const favoriteData = {

                id:
                    kazi.id,

                name:
                    kazi.name,

                image:
                    kazi.officeImage ||
                    "images/avatar.png",

                phone:
                    kazi.phone ||
                    "",

                map:
                    kazi.map ||
                    "",

                type:
                    "⚖️ কাজী অফিস",

                details:
                    "kazi-office-details.html?id=" +
                    encodeURIComponent(
                        kazi.id
                    )

            };


            // Existing custom function

            if (
                typeof favoriteKaziOffice ===
                "function"
            ) {

                favoriteKaziOffice(
                    favoriteData
                );

            }

            // Generic favorite system

            else if (
                typeof toggleFavorite ===
                "function"
            ) {

                toggleFavorite(
                    favoriteData
                );

            }


            // Update icon

            if (
                typeof isFavorite ===
                "function"
            ) {

                favoriteBtn.textContent =
                    isFavorite(kazi.id)
                        ? "❤️"
                        : "🤍";

            }

        };

}


// =========================================
// Error
// =========================================

function showError() {

    if (loadingBox) {

        loadingBox.style.display =
            "none";

    }


    if (detailsCard) {

        detailsCard.style.display =
            "none";

    }


    if (errorBox) {

        errorBox.style.display =
            "block";

    }

}


// =========================================
// Start
// =========================================

loadKaziOffice();