
/* =========================================
   SMART PEKUA
   Home Advertisements
   Updated UI:
   - Modern advertisement cards
   - Clean animated images
   - Business address
   - Safe contact button
   - Firebase loading preserved
========================================= */

import { db } from "./firebase.js";

import {
    collection,
    getDocs,
    query,
    where,
    orderBy
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const advertisementsList =
    document.getElementById("advertisementsList");


/* =========================================
   Load Approved Advertisements
========================================= */

async function loadAdvertisements() {

    if (!advertisementsList) return;

    advertisementsList.innerHTML = `
        <div class="public-advertisements-loading">
            <span class="ad-loading-spinner"></span>
            <span>বিজ্ঞাপন লোড হচ্ছে...</span>
        </div>
    `;

    try {

        const advertisementsRef =
            collection(db, "advertisements");

        let snapshot;

        try {

            const advertisementsQuery = query(
                advertisementsRef,
                where("status", "==", "Approved"),
                orderBy("createdAt", "desc")
            );

            snapshot = await getDocs(
                advertisementsQuery
            );

        } catch (error) {

            console.warn(
                "Fallback advertisement query:",
                error
            );

            const advertisementsQuery = query(
                advertisementsRef,
                where("status", "==", "Approved")
            );

            snapshot = await getDocs(
                advertisementsQuery
            );
        }

        const advertisements = [];

        snapshot.forEach((item) => {

            advertisements.push({
                id: item.id,
                ...item.data()
            });

        });

        // Newest advertisements first
        advertisements.sort((a, b) => {

            return (
                getTimestampMillis(b.createdAt) -
                getTimestampMillis(a.createdAt)
            );

        });

        displayAdvertisements(advertisements);

    } catch (error) {

        console.error(
            "Home Advertisement Error:",
            error
        );

        advertisementsList.innerHTML = `
            <div class="advertisements-message">
                <span class="ad-message-icon">⚠️</span>
                <p>বিজ্ঞাপন লোড করা যায়নি।</p>
                <button
                    type="button"
                    class="advertisement-retry-btn">
                    আবার চেষ্টা করুন
                </button>
            </div>
        `;

        const retryButton =
            advertisementsList.querySelector(
                ".advertisement-retry-btn"
            );

        if (retryButton) {
            retryButton.addEventListener(
                "click",
                loadAdvertisements
            );
        }
    }
}


/* =========================================
   Display Advertisements
========================================= */

function displayAdvertisements(list) {

    if (!advertisementsList) return;

    advertisementsList.innerHTML = "";

    if (!list.length) {

        advertisementsList.innerHTML = `
            <div class="advertisements-message">
                <span class="ad-message-icon">📢</span>
                <p>বর্তমানে কোনো বিজ্ঞাপন নেই।</p>
                <span class="ad-message-subtitle">
                    নতুন বিজ্ঞাপন প্রকাশিত হলে এখানে দেখা যাবে।
                </span>
            </div>
        `;

        return;
    }

    const fragment = document.createDocumentFragment();

    list.forEach((advertisement, index) => {

        const card = document.createElement("article");

        card.className = "advertisement-card";
        card.style.setProperty(
            "--ad-card-index",
            Math.min(index, 5)
        );

        const businessName =
            advertisement.businessName ||
            "বিজ্ঞাপনদাতা";

        const subject =
            advertisement.subject ||
            "বিজ্ঞাপন";

        const description =
            advertisement.description || "";

        const address =
            typeof advertisement.address === "string"
                ? advertisement.address.trim()
                : "";

        const category =
            advertisement.advertisementType || "";

        const imageUrl =
            typeof advertisement.imageUrl === "string"
                ? advertisement.imageUrl.trim()
                : "";

        // Sanitize phone number for tel: URL
        const rawPhone =
            advertisement.phone == null
                ? ""
                : String(advertisement.phone).trim();

        const safePhone =
            rawPhone.replace(/[^\d+*#,;]/g, "");

        const hasPhone =
            Boolean(safePhone && /[0-9]/.test(safePhone));

        card.innerHTML = `

            <div class="advertisement-image-box">

                ${
                    imageUrl
                    ? `
                        <img
                            class="advertisement-image"
                            src="${escapeHtml(imageUrl)}"
                            alt="${escapeHtml(businessName)}"
                            loading="lazy"
                            decoding="async"
                        >

                        <div class="advertisement-image-placeholder"
                             aria-hidden="true">
                            <span>📢</span>
                        </div>
                    `
                    : `
                        <div class="advertisement-image-placeholder
                                    advertisement-image-placeholder-visible">
                            <span>📢</span>
                            <small>প্রতিষ্ঠানের বিজ্ঞাপন</small>
                        </div>
                    `
                }

                <div class="advertisement-image-shimmer"
                     aria-hidden="true"></div>

            </div>

            <div class="advertisement-content">

                ${
                    category
                    ? `
                        <div class="advertisement-type">
                            <span aria-hidden="true">✦</span>
                            ${escapeHtml(category)}
                        </div>
                    `
                    : ""
                }

                <h3 class="advertisement-business-name">
                    ${escapeHtml(businessName)}
                </h3>

                <h4 class="advertisement-subject">
                    ${escapeHtml(subject)}
                </h4>

                ${
                    description
                    ? `
                        <p class="advertisement-description">
                            ${escapeHtml(description)}
                        </p>
                    `
                    : ""
                }

                ${
                    address
                    ? `
                        <div class="advertisement-address">
                            <span
                                class="advertisement-address-icon"
                                aria-hidden="true">
                                📍
                            </span>

                            <div class="advertisement-address-text">
                                <span class="advertisement-address-label">
                                    প্রতিষ্ঠানের ঠিকানা
                                </span>

                                <span class="advertisement-address-value">
                                    ${escapeHtml(address)}
                                </span>
                            </div>
                        </div>
                    `
                    : ""
                }

                ${
                    hasPhone
                    ? `
                        <a
                            href="tel:${escapeHtml(safePhone)}"
                            class="advertisement-call-btn">

                            <span class="advertisement-call-icon"
                                  aria-hidden="true">☎</span>

                            <span>যোগাযোগ করুন</span>

                            <span class="advertisement-call-arrow"
                                  aria-hidden="true">›</span>
                        </a>
                    `
                    : ""
                }

            </div>
        `;

        // Graceful image fallback
        const image =
            card.querySelector(".advertisement-image");

        if (image) {

            image.addEventListener("error", () => {

                image.hidden = true;

                const placeholder =
                    card.querySelector(
                        ".advertisement-image-placeholder"
                    );

                if (placeholder) {
                    placeholder.classList.add(
                        "advertisement-image-placeholder-visible"
                    );
                }

            }, { once: true });

            image.addEventListener("load", () => {

                const placeholder =
                    card.querySelector(
                        ".advertisement-image-placeholder"
                    );

                if (placeholder) {
                    placeholder.classList.add(
                        "advertisement-image-placeholder-loaded"
                    );
                }

            }, { once: true });
        }

        fragment.appendChild(card);
    });

    advertisementsList.appendChild(fragment);
}


/* =========================================
   Timestamp
========================================= */

function getTimestampMillis(timestamp) {

    if (!timestamp) return 0;

    if (typeof timestamp.toMillis === "function") {
        return timestamp.toMillis();
    }

    if (typeof timestamp.seconds === "number") {
        return timestamp.seconds * 1000;
    }

    if (timestamp instanceof Date) {
        return timestamp.getTime();
    }

    return 0;
}


/* =========================================
   Escape HTML
========================================= */

function escapeHtml(value) {

    if (value === null || value === undefined) {
        return "";
    }

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


/* =========================================
   Start
========================================= */

loadAdvertisements();
