// =========================================
// SMART PEKUA
// Regional Singer Details
// =========================================

import { db } from "./firebase.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


// =========================================
// Container
// =========================================

const detailsContainer =
    document.getElementById("regionalSingerDetails");


// =========================================
// Get Singer ID
// =========================================

const params =
    new URLSearchParams(window.location.search);

const singerId =
    params.get("id");


// =========================================
// Load Singer Details
// =========================================

async function loadSingerDetails() {

    if (!detailsContainer) {
        console.error(
            "regionalSingerDetails element পাওয়া যায়নি।"
        );
        return;
    }


    // ID পাওয়া যায়নি

    if (!singerId) {

        showError(
            "শিল্পীর তথ্য পাওয়া যায়নি।"
        );

        return;
    }


    try {

        const singerRef =
            doc(
                db,
                "regional_singers",
                singerId
            );


        const singerSnapshot =
            await getDoc(singerRef);


        // শিল্পী পাওয়া যায়নি

        if (!singerSnapshot.exists()) {

            showError(
                "এই শিল্পীর তথ্য পাওয়া যায়নি।"
            );

            return;
        }


        const singer =
            singerSnapshot.data();


        renderSingerDetails(singer);


    } catch (error) {

        console.error(
            "Singer Details Load Error:",
            error
        );


        showError(
            "তথ্য লোড করা সম্ভব হয়নি।"
        );

    }

}


// =========================================
// Render Details
// =========================================

function renderSingerDetails(singer) {

    const name =
        singer.name || "নাম জানা নেই";


    const image =
        singer.image || "";


    const imageHtml = image

        ? `
            <div class="singer-details-image-box">

                <img
                    src="${escapeAttribute(image)}"
                    alt="${escapeAttribute(name)}"
                    class="singer-details-image"
                    onerror="
                        this.style.display='none';
                        this.parentElement.classList.add('no-image');
                    "
                >

                <span class="singer-details-image-icon">
                    🎤
                </span>

            </div>
        `

        : `

            <div class="singer-details-image-box no-image">

                <span class="singer-details-image-icon">
                    🎤
                </span>

            </div>

        `;


    const youtubeHtml =
        singer.youtube

        ? `
            <a
                href="${escapeAttribute(singer.youtube)}"
                target="_blank"
                rel="noopener noreferrer"
                class="details-social-btn youtube-btn"
            >

                <span class="social-btn-icon">
                    ▶
                </span>

                <span>
                    YouTube
                </span>

            </a>
        `

        : "";


    const facebookHtml =
        singer.facebook

        ? `
            <a
                href="${escapeAttribute(singer.facebook)}"
                target="_blank"
                rel="noopener noreferrer"
                class="details-social-btn facebook-btn"
            >

                <span class="social-btn-icon">
                    f
                </span>

                <span>
                    Facebook
                </span>

            </a>
        `

        : "";


    detailsContainer.innerHTML = `

        <article class="regional-singer-details-card">


            <!-- Image -->

            ${imageHtml}


            <!-- Information -->

            <div class="singer-details-info">


                <h2 class="singer-details-name">

                    ${escapeHtml(name)}

                </h2>


                ${
                    singer.area

                    ? `

                        <div class="singer-details-area">

                            📍

                            <span>
                                ${escapeHtml(singer.area)}
                            </span>

                        </div>

                    `

                    : ""
                }


                ${
                    singer.description

                    ? `

                        <div class="singer-details-description">

                            <h3>
                                শিল্পী পরিচিতি
                            </h3>

                            <p>
                                ${escapeHtml(
                                    singer.description
                                )}
                            </p>

                        </div>

                    `

                    : ""
                }


                ${
                    youtubeHtml || facebookHtml

                    ? `

                        <div class="singer-details-social">

                            <h3>
                                সামাজিক যোগাযোগ
                            </h3>

                            <div class="details-social-buttons">

                                ${youtubeHtml}

                                ${facebookHtml}

                            </div>

                        </div>

                    `

                    : ""
                }


            </div>


        </article>

    `;


    // Browser title

    document.title =
        `${name} - Smart Pekua`;

}


// =========================================
// Error
// =========================================

function showError(message) {

    detailsContainer.innerHTML = `

        <div class="singer-details-error">

            <div class="error-icon">
                ⚠️
            </div>

            <h3>
                তথ্য পাওয়া যায়নি
            </h3>

            <p>
                ${escapeHtml(message)}
            </p>

            <button
                onclick="history.back()"
                class="error-back-btn"
            >
                ← ফিরে যান
            </button>

        </div>

    `;

}


// =========================================
// Escape HTML
// =========================================

function escapeHtml(value) {

    if (
        value === null ||
        value === undefined
    ) {
        return "";
    }


    return String(value)

        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


// =========================================
// Escape Attribute
// =========================================

function escapeAttribute(value) {

    return escapeHtml(value);

}


// =========================================
// Start
// =========================================

loadSingerDetails();