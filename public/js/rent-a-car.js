// =========================================================
// SMART PEKUA
// Rent A Car - User Side
// Firestore Collection: rent_a_cars
// =========================================================

import { db } from "./firebase.js";

import {
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


// =========================================================
// Elements
// =========================================================

const rentCarList =
    document.getElementById("rentCarList");

const rentCarSearch =
    document.getElementById("rentCarSearch");

const rentCarCount =
    document.getElementById("rentCarCount");

const rentCarMessage =
    document.getElementById("rentCarMessage");


// =========================================================
// Data
// =========================================================

let allRentCars = [];


// =========================================================
// Load Cars
// =========================================================

async function loadRentCars() {

    if (!rentCarList) {
        return;
    }

    rentCarList.innerHTML = `
        <div class="rent-car-loading">

            <div class="rent-car-loading-icon">
                🚗
            </div>

            <p>
                গাড়ির তথ্য লোড হচ্ছে...
            </p>

        </div>
    `;

    try {

        const snapshot =
            await getDocs(
                collection(
                    db,
                    "rent_a_cars"
                )
            );

        allRentCars = [];

        snapshot.forEach(doc => {

            allRentCars.push({
                id: doc.id,
                ...doc.data()
            });

        });

        renderRentCars(allRentCars);

    } catch (error) {

        console.error(
            "Rent A Car Error:",
            error
        );

        showMessage(
            "⚠️ গাড়ির তথ্য লোড করা যায়নি।"
        );
    }
}


// =========================================================
// Render Cars
// =========================================================

function renderRentCars(cars) {

    if (!rentCarList) {
        return;
    }

    rentCarList.innerHTML = "";

    if (!cars || cars.length === 0) {

        rentCarCount.textContent =
            "কোনো গাড়ি পাওয়া যায়নি";

        rentCarList.innerHTML = `

            <div class="rent-car-empty">

                <div class="rent-car-empty-icon">
                    🚗
                </div>

                <h3>
                    কোনো গাড়ি পাওয়া যায়নি
                </h3>

                <p>
                    বর্তমানে দেখানোর মতো
                    কোনো গাড়ির তথ্য নেই।
                </p>

            </div>

        `;

        return;
    }


    // Count

    rentCarCount.textContent =
        `${cars.length}টি গাড়ি পাওয়া গেছে`;


    // Cards

    cars.forEach(car => {

        const card =
            document.createElement("article");

        card.className =
            "rent-car-card";


        // -----------------------------------------
        // Basic Data
        // -----------------------------------------

        const name =
            car.name ||
            "গাড়ির নাম নেই";

        const type =
            car.type ||
            "গাড়ির ধরন উল্লেখ নেই";

        const model =
            car.model ||
            car.year ||
            "";

        const seats =
            car.seats ||
            "";

        const location =
            car.location ||
            "লোকেশন উল্লেখ নেই";

        const driverOption =
            car.driverOption ||
            car.driver ||
            "";

        const status =
            car.status ||
            "Available";

        const image =
            car.image ||
            "images/avatar.png";

        const phone =
            car.phone ||
            "";

        const map =
            car.map ||
            "";

        const description =
            car.description ||
            "";


        // -----------------------------------------
        // Status
        // -----------------------------------------

        const statusText =
            String(status)
                .toLowerCase()
                .includes("rent")
                ? "ভাড়া হয়েছে"
                : "ভাড়ার জন্য available";


        const statusClass =
            String(status)
                .toLowerCase()
                .includes("rent")
                ? "rented"
                : "available";


        // -----------------------------------------
        // Model
        // -----------------------------------------

        const modelHTML =
            model
            ? `
                <div class="rent-car-info-item">
                    <span>📅</span>
                    <span>${escapeHtml(model)}</span>
                </div>
              `
            : "";


        // -----------------------------------------
        // Seats
        // -----------------------------------------

        const seatsHTML =
            seats
            ? `
                <div class="rent-car-info-item">
                    <span>👥</span>
                    <span>${escapeHtml(seats)} আসন</span>
                </div>
              `
            : "";


        // -----------------------------------------
        // Driver
        // -----------------------------------------

        const driverHTML =
            driverOption
            ? `
                <div class="rent-car-info-item">
                    <span>👨‍✈️</span>
                    <span>${escapeHtml(driverOption)}</span>
                </div>
              `
            : "";


        // -----------------------------------------
        // Description
        // -----------------------------------------

        const descriptionHTML =
            description
            ? `
                <p class="rent-car-description">
                    ${escapeHtml(description)}
                </p>
              `
            : "";


        // -----------------------------------------
        // Call Button
        // -----------------------------------------

        const callHTML =
            phone
            ? `
                <a
                    href="tel:${escapeHtml(phone)}"
                    class="rent-car-call-btn">
                    📞 কল করুন
                </a>
              `
            : `
                <button
                    type="button"
                    class="rent-car-call-btn disabled"
                    disabled>
                    📞 নম্বর নেই
                </button>
              `;


        // -----------------------------------------
        // Map Button
        // -----------------------------------------

        const mapHTML =
            map
            ? `
                <a
                    href="${escapeHtml(map)}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="rent-car-map-btn">
                    📍 লোকেশন
                </a>
              `
            : "";


        // -----------------------------------------
        // Details Button
        // -----------------------------------------

        const detailsURL =
            `rent-a-car-details.html?id=${
                encodeURIComponent(car.id)
            }`;


        // -----------------------------------------
        // Card HTML
        // -----------------------------------------

        card.innerHTML = `

            <div class="rent-car-image-box">

                <img
                    src="${escapeHtml(image)}"
                    alt="${escapeHtml(name)}"
                    class="rent-car-image"
                    loading="lazy"
                    onerror="
                        this.src='images/avatar.png';
                    ">

                <span
                    class="
                        rent-car-status
                        ${statusClass}
                    ">
                    ${statusText}
                </span>

            </div>


            <div class="rent-car-content">

                <h2 class="rent-car-name">
                    ${escapeHtml(name)}
                </h2>


                <div class="rent-car-type">
                    🚐
                    ${escapeHtml(type)}
                </div>


                <div class="rent-car-info">

                    ${modelHTML}

                    ${seatsHTML}

                    <div class="rent-car-info-item">
                        <span>📍</span>
                        <span>
                            ${escapeHtml(location)}
                        </span>
                    </div>

                    ${driverHTML}

                </div>


                ${descriptionHTML}


                <div class="rent-car-actions">

                    ${callHTML}

                    ${mapHTML}

                </div>


                <a
                    href="${detailsURL}"
                    class="rent-car-details-btn">

                    বিস্তারিত দেখুন
                    <span>→</span>

                </a>

            </div>

        `;


        rentCarList.appendChild(card);

    });

}


// =========================================================
// Search
// =========================================================

if (rentCarSearch) {

    rentCarSearch.addEventListener(
        "input",
        () => {

            const keyword =
                rentCarSearch.value
                    .trim()
                    .toLowerCase();


            if (!keyword) {

                renderRentCars(
                    allRentCars
                );

                return;
            }


            const filtered =
                allRentCars.filter(car => {

                    const searchableText = [

                        car.name,

                        car.type,

                        car.model,

                        car.year,

                        car.location,

                        car.driverOption,

                        car.driver,

                        car.phone,

                        car.description,

                        car.status

                    ]
                    .filter(Boolean)
                    .join(" ")
                    .toLowerCase();


                    return searchableText
                        .includes(keyword);

                });


            renderRentCars(filtered);

        }
    );

}


// =========================================================
// Message
// =========================================================

function showMessage(message) {

    if (rentCarMessage) {

        rentCarMessage.innerHTML = `

            <div class="rent-car-error">

                <div>
                    ${message}
                </div>

                <button
                    type="button"
                    onclick="location.reload()">

                    আবার চেষ্টা করুন

                </button>

            </div>

        `;

        rentCarMessage.style.display =
            "block";
    }


    if (rentCarList) {

        rentCarList.innerHTML = "";

    }


    if (rentCarCount) {

        rentCarCount.textContent = "";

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

loadRentCars();