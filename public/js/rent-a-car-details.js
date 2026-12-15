// =========================================================
// SMART PEKUA
// Rent A Car - Details
// Firestore Collection: rent_a_cars
// =========================================================

import { db } from "./firebase.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


// =========================================================
// Elements
// =========================================================

const detailsContainer =
    document.getElementById("rentCarDetails");

const loadingBox =
    document.getElementById("rentCarDetailsLoading");

const messageBox =
    document.getElementById("rentCarDetailsMessage");


// =========================================================
// Get Car ID
// =========================================================

const params =
    new URLSearchParams(
        window.location.search
    );

const carId =
    params.get("id");


// =========================================================
// Load Car Details
// =========================================================

async function loadCarDetails() {

    if (!detailsContainer) {
        return;
    }


    // -----------------------------------------
    // Check ID
    // -----------------------------------------

    if (!carId) {

        showMessage(
            "❌ গাড়ির তথ্যের আইডি পাওয়া যায়নি।"
        );

        return;
    }


    try {

        const carRef =
            doc(
                db,
                "rent_a_cars",
                carId
            );


        const carSnap =
            await getDoc(carRef);


        // -----------------------------------------
        // Document Not Found
        // -----------------------------------------

        if (!carSnap.exists()) {

            showMessage(
                "❌ এই গাড়ির তথ্য পাওয়া যায়নি।"
            );

            return;
        }


        const car =
            {
                id: carSnap.id,
                ...carSnap.data()
            };


        renderCarDetails(car);


    } catch (error) {

        console.error(
            "Rent A Car Details Error:",
            error
        );


        showMessage(
            "⚠️ গাড়ির তথ্য লোড করা যায়নি।"
        );
    }
}


// =========================================================
// Render Details
// =========================================================

function renderCarDetails(car) {

    const name =
        car.name ||
        "গাড়ির নাম নেই";

    const type =
        car.type ||
        "গাড়ির ধরন উল্লেখ নেই";

    const image =
        car.image ||
        "images/avatar.png";

    const model =
        car.model ||
        car.year ||
        "";

    const seats =
        car.seats ||
        "";

    const location =
        car.location ||
        "";

    const driverOption =
        car.driverOption ||
        car.driver ||
        "";

    const driverName =
        car.driverName ||
        "";

    const phone =
        car.phone ||
        "";

    const description =
        car.description ||
        "";

    const status =
        car.status ||
        "Available";

    const map =
        car.map ||
        "";


    // =================================================
    // Status
    // =================================================

    const isRented =
        String(status)
            .toLowerCase()
            .includes("rent");


    const statusText =
        isRented
            ? "🔴 বর্তমানে ভাড়া হয়েছে"
            : "🟢 ভাড়ার জন্য available";


    const statusClass =
        isRented
            ? "rented"
            : "available";


    // =================================================
    // Model
    // =================================================

    const modelHTML =
        model
        ? `
            <div class="detail-info-item">

                <div class="detail-info-icon">
                    📅
                </div>

                <div class="detail-info-content">

                    <span>
                        মডেল / সাল
                    </span>

                    <strong>
                        ${escapeHtml(model)}
                    </strong>

                </div>

            </div>
          `
        : "";


    // =================================================
    // Seats
    // =================================================

    const seatsHTML =
        seats
        ? `
            <div class="detail-info-item">

                <div class="detail-info-icon">
                    👥
                </div>

                <div class="detail-info-content">

                    <span>
                        আসন সংখ্যা
                    </span>

                    <strong>
                        ${escapeHtml(seats)} আসন
                    </strong>

                </div>

            </div>
          `
        : "";


    // =================================================
    // Location
    // =================================================

    const locationHTML =
        location
        ? `
            <div class="detail-info-item">

                <div class="detail-info-icon">
                    📍
                </div>

                <div class="detail-info-content">

                    <span>
                        বর্তমান লোকেশন
                    </span>

                    <strong>
                        ${escapeHtml(location)}
                    </strong>

                </div>

            </div>
          `
        : "";


    // =================================================
    // Driver Option
    // =================================================

    const driverOptionHTML =
        driverOption
        ? `
            <div class="detail-info-item">

                <div class="detail-info-icon">
                    👨‍✈️
                </div>

                <div class="detail-info-content">

                    <span>
                        চালক
                    </span>

                    <strong>
                        ${escapeHtml(driverOption)}
                    </strong>

                </div>

            </div>
          `
        : "";


    // =================================================
    // Driver Name
    // =================================================

    const driverNameHTML =
        driverName
        ? `
            <div class="detail-info-item">

                <div class="detail-info-icon">
                    👤
                </div>

                <div class="detail-info-content">

                    <span>
                        চালকের নাম
                    </span>

                    <strong>
                        ${escapeHtml(driverName)}
                    </strong>

                </div>

            </div>
          `
        : "";


    // =================================================
    // Phone
    // =================================================

    const phoneHTML =
        phone
        ? `
            <div class="detail-info-item">

                <div class="detail-info-icon">
                    📞
                </div>

                <div class="detail-info-content">

                    <span>
                        যোগাযোগ নম্বর
                    </span>

                    <strong>
                        ${escapeHtml(phone)}
                    </strong>

                </div>

            </div>
          `
        : "";


    // =================================================
    // Description
    // =================================================

    const descriptionHTML =
        description
        ? `
            <section
                class="car-description-section">

                <h3>
                    📝 গাড়ি সম্পর্কে
                </h3>

                <p>
                    ${escapeHtml(description)}
                </p>

            </section>
          `
        : "";


    // =================================================
    // Call Button
    // =================================================

    const callButton =
        phone
        ? `
            <a
                href="tel:${escapeHtml(phone)}"
                class="details-call-btn">

                📞 কল করুন

            </a>
          `
        : `
            <button
                type="button"
                class="details-call-btn disabled"
                disabled>

                📞 নম্বর নেই

            </button>
          `;


    // =================================================
    // Map Button
    // =================================================

    const mapButton =
        map
        ? `
            <a
                href="${escapeHtml(map)}"
                target="_blank"
                rel="noopener noreferrer"
                class="details-map-btn">

                📍 Google Map

            </a>
          `
        : "";


    // =================================================
    // Render
    // =================================================

    detailsContainer.innerHTML = `

        <!-- =========================================
             MAIN CARD
        ========================================== -->

        <article class="car-details-card">


            <!-- =====================================
                 IMAGE
            ====================================== -->

            <div class="car-details-image-box">

                <img
                    src="${escapeHtml(image)}"
                    alt="${escapeHtml(name)}"
                    class="car-details-image"
                    onerror="
                        this.src='images/avatar.png';
                    ">

                <div
                    class="
                        car-details-status
                        ${statusClass}
                    ">

                    ${statusText}

                </div>

            </div>


            <!-- =====================================
                 TITLE
            ====================================== -->

            <div class="car-details-header">

                <h2 class="car-details-name">
                    ${escapeHtml(name)}
                </h2>

                <div class="car-details-type">
                    🚐
                    ${escapeHtml(type)}
                </div>

            </div>


            <!-- =====================================
                 INFORMATION
            ====================================== -->

            <div class="car-details-info">

                ${modelHTML}

                ${seatsHTML}

                ${locationHTML}

                ${driverOptionHTML}

                ${driverNameHTML}

                ${phoneHTML}

            </div>


            <!-- =====================================
                 DESCRIPTION
            ====================================== -->

            ${descriptionHTML}


            <!-- =====================================
                 ACTIONS
            ====================================== -->

            <div class="car-details-actions">

                ${callButton}

                ${mapButton}

            </div>


        </article>


        <!-- =========================================
             BACK BUTTON
        ========================================== -->

        <a
            href="rent-a-car.html"
            class="back-to-rent-car">

            ← সব গাড়ি দেখুন

        </a>

    `;


    // Hide loading

    if (loadingBox) {

        loadingBox.style.display =
            "none";
    }


    // Show details

    detailsContainer.style.display =
        "block";

}


// =========================================================
// Error / Message
// =========================================================

function showMessage(message) {

    if (loadingBox) {

        loadingBox.style.display =
            "none";
    }


    if (detailsContainer) {

        detailsContainer.style.display =
            "none";

        detailsContainer.innerHTML =
            "";
    }


    if (messageBox) {

        messageBox.innerHTML = `

            <div class="rent-car-details-error">

                <div class="details-error-icon">
                    🚗
                </div>

                <h3>
                    তথ্য পাওয়া যায়নি
                </h3>

                <p>
                    ${escapeHtml(message)}
                </p>

                <a
                    href="rent-a-car.html"
                    class="error-back-btn">

                    ← সব গাড়ি দেখুন

                </a>

            </div>

        `;

        messageBox.style.display =
            "block";
    }
}


// =========================================================
// Escape HTML
// =========================================================

function escapeHtml(value) {

    if (
        value === null ||
        value === undefined
    ) {
        return "";
    }

    return String(value)

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );
}


// =========================================================
// Start
// =========================================================

loadCarDetails();