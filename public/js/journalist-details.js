// =========================================
// SMART PEKUA
// Journalist Details
// Static + Firestore
// =========================================

import { db } from "./firebase.js";

import {
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


// =========================================
// Existing Journalists
// =========================================

const staticJournalists = [

];


// =========================================
// Elements
// =========================================

const detailsBox =
    document.getElementById("journalistDetails");


// =========================================
// Get Journalist ID
// =========================================

const params =
    new URLSearchParams(
        window.location.search
    );

const journalistId =
    params.get("id");


// =========================================
// Load Journalist
// =========================================

async function loadJournalistDetails() {

    if (!detailsBox) {
        return;
    }


    detailsBox.innerHTML = `

        <div class="details-loading">

            ⏳ তথ্য লোড হচ্ছে...

        </div>

    `;


    // =====================================
    // First: Static Journalists
    // =====================================

    const staticJournalist =
        staticJournalists.find(
            item => item.id === journalistId
        );


    if (staticJournalist) {

        showJournalistDetails(
            staticJournalist
        );

        return;

    }


    // =====================================
    // Second: Firestore
    // =====================================

    try {

        const snapshot =
            await getDocs(
                collection(
                    db,
                    "journalists"
                )
            );


        let firestoreJournalist =
            null;


        snapshot.forEach((item) => {

            if (item.id === journalistId) {

                const data =
                    item.data();


                firestoreJournalist = {

                    id: item.id,

                    name:
                        data.name || "",

                    media:
                        data.media || "",

                    phone:
                        data.phone || "",

                    facebook:
                        data.facebook || "",

                    image:
                        data.image || "",

                    designation:
                        data.designation || "",

                    area:
                        data.area || "",

                    description:
                        data.description || ""

                };

            }

        });


        if (!firestoreJournalist) {

            showNotFound();

            return;

        }


        showJournalistDetails(
            firestoreJournalist
        );


    } catch (error) {

        console.error(
            "Journalist Details Error:",
            error
        );


        showError(
            error.message
        );

    }

}


// =========================================
// Show Details
// =========================================

function showJournalistDetails(
    journalist
) {

    const image =
        journalist.image ||
        "images/default-journalist.png";


    detailsBox.innerHTML = `

        <div class="journalist-profile">


            <!-- Profile Photo -->

            <div class="profile-photo">

                <img
                    src="${escapeAttribute(image)}"
                    alt="${escapeAttribute(
                        journalist.name
                    )}"
                    onerror="
                        this.style.display='none';
                    "
                >

            </div>


            <!-- Name -->

            <h2 class="profile-name">

                ${escapeHtml(
                    journalist.name
                )}

            </h2>


            ${
                journalist.media
                ?
                `
                <p class="profile-media">

                    📰 ${escapeHtml(
                        journalist.media
                    )}

                </p>
                `
                :
                ""
            }


            <!-- Information -->

            <div class="profile-info">


                ${
                    journalist.media
                    ?
                    `
                    <div class="info-row">

                        <div class="info-icon">
                            📰
                        </div>

                        <div class="info-text">

                            <span class="info-label">
                                পত্রিকা / মিডিয়া
                            </span>

                            <span class="info-value">
                                ${escapeHtml(
                                    journalist.media
                                )}
                            </span>

                        </div>

                    </div>
                    `
                    :
                    ""
                }


                ${
                    journalist.designation
                    ?
                    `
                    <div class="info-row">

                        <div class="info-icon">
                            💼
                        </div>

                        <div class="info-text">

                            <span class="info-label">
                                পদবি
                            </span>

                            <span class="info-value">
                                ${escapeHtml(
                                    journalist.designation
                                )}
                            </span>

                        </div>

                    </div>
                    `
                    :
                    ""
                }


                ${
                    journalist.area
                    ?
                    `
                    <div class="info-row">

                        <div class="info-icon">
                            📍
                        </div>

                        <div class="info-text">

                            <span class="info-label">
                                এলাকা
                            </span>

                            <span class="info-value">
                                ${escapeHtml(
                                    journalist.area
                                )}
                            </span>

                        </div>

                    </div>
                    `
                    :
                    ""
                }


                ${
                    journalist.phone
                    ?
                    `
                    <div class="info-row">

                        <div class="info-icon">
                            📞
                        </div>

                        <div class="info-text">

                            <span class="info-label">
                                মোবাইল নম্বর
                            </span>

                            <span class="info-value">
                                ${escapeHtml(
                                    journalist.phone
                                )}
                            </span>

                        </div>

                    </div>
                    `
                    :
                    ""
                }


                ${
                    journalist.description
                    ?
                    `
                    <div class="info-row">

                        <div class="info-icon">
                            📝
                        </div>

                        <div class="info-text">

                            <span class="info-label">
                                পরিচিতি
                            </span>

                            <span class="info-value">
                                ${escapeHtml(
                                    journalist.description
                                )}
                            </span>

                        </div>

                    </div>
                    `
                    :
                    ""
                }


            </div>


            <!-- Action Buttons -->

            <div class="profile-actions">


                ${
                    journalist.phone
                    ?
                    `
                    <a
                        href="tel:${escapeAttribute(
                            journalist.phone
                        )}"
                        class="profile-action call-btn"
                    >

                        📞 কল করুন

                    </a>
                    `
                    :
                    ""
                }


                ${
                    journalist.facebook
                    ?
                    `
                    <a
                        href="${escapeAttribute(
                            journalist.facebook
                        )}"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="profile-action facebook-btn"
                    >

                        🔵 Facebook

                    </a>
                    `
                    :
                    ""
                }


            </div>


        </div>

    `;


    // =====================================
    // Image Fallback
    // =====================================

    const profileImage =
        detailsBox.querySelector(
            ".profile-photo img"
        );


    if (profileImage) {

        profileImage.addEventListener(
            "error",
            function () {

                this.style.display =
                    "none";

            }
        );

    }

}


// =========================================
// Not Found
// =========================================

function showNotFound() {

    detailsBox.innerHTML = `

        <div class="details-error">

            ❌ সাংবাদিকের তথ্য পাওয়া যায়নি।

            <br><br>

            <a
                href="journalists.html"
                style="
                    color:#1E88E5;
                    text-decoration:none;
                "
            >
                ← সাংবাদিক তালিকায় ফিরে যান
            </a>

        </div>

    `;

}


// =========================================
// Error
// =========================================

function showError(
    message
) {

    detailsBox.innerHTML = `

        <div class="details-error">

            ⚠️ তথ্য লোড করা যায়নি।

            <br><br>

            <small>
                ${escapeHtml(message)}
            </small>

            <br><br>

            <a
                href="journalists.html"
                style="
                    color:#1E88E5;
                    text-decoration:none;
                "
            >
                ← সাংবাদিক তালিকায় ফিরে যান
            </a>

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


// =========================================
// Escape Attribute
// =========================================

function escapeAttribute(value) {

    return escapeHtml(value);

}


// =========================================
// Start
// =========================================

loadJournalistDetails();