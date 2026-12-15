// =========================================
// SMART PEKUA
// Regional Singers
// =========================================

import { db } from "./firebase.js";

import {
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


// =========================================
// Firestore
// =========================================

const singersCollection =
    collection(db, "regional_singers");


// =========================================
// Elements
// =========================================

const singersList =
    document.getElementById("regionalSingersList");

const searchInput =
    document.getElementById("regionalSingerSearch");


// =========================================
// All Singers
// =========================================

let allSingers = [];


// =========================================
// Load
// =========================================

async function loadRegionalSingers() {

    if (!singersList) return;


    singersList.innerHTML = `
        <div class="regional-singers-loading">
            শিল্পীদের তথ্য লোড হচ্ছে...
        </div>
    `;


    try {

        const snapshot =
            await getDocs(singersCollection);


        allSingers = [];


        snapshot.forEach(item => {

            allSingers.push({

                id: item.id,

                ...item.data()

            });

        });


        renderSingers(allSingers);


    } catch (error) {

        console.error(
            "Regional Singers Error:",
            error
        );


        singersList.innerHTML = `

            <div class="regional-singers-empty">

                <div class="regional-singers-empty-icon">
                    ⚠️
                </div>

                <h3>
                    তথ্য লোড করা যায়নি
                </h3>

                <p>
                    ${escapeHtml(error.message)}
                </p>

            </div>

        `;

    }

}


// =========================================
// Render
// =========================================

function renderSingers(singers) {

    singersList.innerHTML = "";


    if (!singers.length) {

        singersList.innerHTML = `

            <div class="regional-singers-empty">

                <div class="regional-singers-empty-icon">
                    🎤
                </div>

                <h3>
                    কোনো শিল্পী পাওয়া যায়নি
                </h3>

                <p>
                    এখনো কোনো শিল্পীর তথ্য যোগ করা হয়নি।
                </p>

            </div>

        `;

        return;

    }


    singers.forEach((singer, index) => {

        const card =
            document.createElement("article");


        card.className =
            "regional-singer-card";


        // =================================
        // Animation Delay
        // =================================

        card.style.setProperty(
            "--card-delay",
            `${Math.min(index * 0.08, 0.5)}s`
        );


        // =================================
        // Card Click
        // =================================

        card.addEventListener(
            "click",
            () => {

                window.location.href =
                    `regional-singer-details.html?id=${encodeURIComponent(
                        singer.id
                    )}`;

            }
        );


        // =================================
        // Image
        // =================================

        const image =
            singer.image || "";


        const imageHtml =
            image

            ? `

                <div class="regional-singer-image">

                    <img
                        src="${escapeAttribute(image)}"
                        alt="${escapeAttribute(
                            singer.name || "শিল্পী"
                        )}"
                        loading="lazy"
                    >

                    <span class="default-mic">
                        🎤
                    </span>

                </div>

            `

            : `

                <div class="regional-singer-image no-image">

                    <span class="default-mic">
                        🎤
                    </span>

                </div>

            `;


        // =================================
        // YouTube Button
        // =================================

        const youtubeHtml =
            singer.youtube

            ? `

                <a
                    href="${escapeAttribute(
                        singer.youtube
                    )}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="regional-singer-social-btn youtube"
                    onclick="event.stopPropagation();"
                >

                    <span>▶</span>

                    YouTube

                </a>

            `

            : "";


        // =================================
        // Facebook Button
        // =================================

        const facebookHtml =
            singer.facebook

            ? `

                <a
                    href="${escapeAttribute(
                        singer.facebook
                    )}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="regional-singer-social-btn facebook"
                    onclick="event.stopPropagation();"
                >

                    <span>f</span>

                    Facebook

                </a>

            `

            : "";


        // =================================
        // Details Button
        // =================================

        const detailsHtml = `

            <div class="regional-singer-details-btn">

                বিস্তারিত দেখুন

                <span>→</span>

            </div>

        `;


        // =================================
        // Card HTML
        // =================================

        card.innerHTML = `

            ${imageHtml}


            <div class="regional-singer-info">


                <h3 class="regional-singer-name">

                    ${escapeHtml(
                        singer.name ||
                        "নাম জানা নেই"
                    )}

                </h3>


                ${
                    singer.area

                    ? `

                        <div class="regional-singer-area">

                            📍

                            ${escapeHtml(
                                singer.area
                            )}

                        </div>

                    `

                    : ""
                }


                ${
                    singer.description

                    ? `

                        <p class="regional-singer-description">

                            ${escapeHtml(
                                singer.description
                            )}

                        </p>

                    `

                    : ""
                }


                ${
                    youtubeHtml ||
                    facebookHtml

                    ? `

                        <div class="regional-singer-social">

                            ${youtubeHtml}

                            ${facebookHtml}

                        </div>

                    `

                    : ""
                }


                ${detailsHtml}


            </div>

        `;


        singersList.appendChild(card);

    });


    // =====================================
    // Start Card Animation
    // =====================================

    animateSingerCards();

}


// =========================================
// Card Scroll Animation
// =========================================

function animateSingerCards() {

    const cards =
        document.querySelectorAll(
            ".regional-singer-card"
        );


    if (!cards.length) {
        return;
    }


    // -------------------------------------
    // Browser doesn't support Observer
    // -------------------------------------

    if (
        !("IntersectionObserver" in window)
    ) {

        cards.forEach(card => {

            card.classList.add(
                "show"
            );

        });

        return;

    }


    const observer =
        new IntersectionObserver(
            entries => {

                entries.forEach(entry => {

                    if (
                        entry.isIntersecting
                    ) {

                        entry.target.classList.add(
                            "show"
                        );


                        observer.unobserve(
                            entry.target
                        );

                    }

                });

            },
            {
                threshold: 0.12
            }
        );


    cards.forEach(card => {

        observer.observe(card);

    });

}


// =========================================
// Search
// =========================================

if (searchInput) {

    searchInput.addEventListener(
        "input",
        () => {

            const keyword =
                searchInput.value
                    .trim()
                    .toLowerCase();


            if (!keyword) {

                renderSingers(
                    allSingers
                );

                return;

            }


            const filtered =
                allSingers.filter(
                    singer => {

                        const name =
                            String(
                                singer.name || ""
                            ).toLowerCase();


                        const area =
                            String(
                                singer.area || ""
                            ).toLowerCase();


                        const description =
                            String(
                                singer.description || ""
                            ).toLowerCase();


                        return (
                            name.includes(keyword) ||
                            area.includes(keyword) ||
                            description.includes(keyword)
                        );

                    }
                );


            renderSingers(
                filtered
            );

        }
    );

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

loadRegionalSingers();