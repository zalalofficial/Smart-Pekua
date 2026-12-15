// =========================================
// SMART PEKUA
// Content Creators
// =========================================

import { db } from "./firebase.js";

import {
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


const creatorList =
    document.getElementById("creatorList");

const creatorSearch =
    document.getElementById("creatorSearch");

const noResult =
    document.getElementById("noResult");


let creators = [];


// =========================================
// Image Path
// =========================================

function getCreatorImage(image) {

    if (!image) {

        return "images/avatar.png";

    }

    image = image.trim();


    if (
        image.startsWith("images/") ||
        image.startsWith("./images/") ||
        image.startsWith("../images/")
    ) {

        return image;

    }


    return `images/content-creators/${image}`;

}


// =========================================
// Load Creators
// =========================================

async function loadCreators() {

    creatorList.innerHTML = `

        <div class="no-result" style="display:block;">

            ⏳ তথ্য লোড হচ্ছে...

        </div>

    `;


    try {

        const snapshot =
            await getDocs(
                collection(
                    db,
                    "content_creators"
                )
            );


        creators = [];


        snapshot.forEach((item) => {

            creators.push({

                id: item.id,

                ...item.data()

            });

        });


        showCreators(creators);

    }


    catch (error) {

        console.error(error);


        creatorList.innerHTML = `

            <div class="no-result" style="display:block;">

                ❌ তথ্য লোড করা যায়নি

            </div>

        `;

    }

}


// =========================================
// Show Creators
// =========================================

function showCreators(list) {

    creatorList.innerHTML = "";


    if (list.length === 0) {

        noResult.style.display =
            "block";

        return;

    }


    noResult.style.display =
        "none";


    list.forEach(
        (creator, index) => {


            const image =
                getCreatorImage(
                    creator.image
                );


            const card =
                document.createElement(
                    "div"
                );


            card.className =
                "creator-card";


            // ---------------------------------
            // Animation Delay
            // ---------------------------------

            card.style.setProperty(
                "--creator-delay",
                `${Math.min(
                    index * 0.08,
                    0.5
                )}s`
            );


            // ---------------------------------
            // Card HTML
            // ---------------------------------

            card.innerHTML = `

                <!-- Creator Image -->

                <img
                    src="${escapeAttribute(image)}"
                    alt="${escapeAttribute(
                        creator.pageName ||
                        "Content Creator"
                    )}"
                    class="creator-image"
                    loading="lazy"
                    onerror="
                        this.src='images/avatar.png';
                    "
                >


                <div class="creator-info">


                    <!-- Page Name -->

                    <h3 class="creator-name">

                        ${escapeHtml(
                            creator.pageName ||
                            "পেজ / চ্যানেলের নাম নেই"
                        )}

                    </h3>


                    <!-- Admin -->

                    ${
                        creator.adminName
                        ?
                        `

                        <div class="creator-admin">

                            👤 পরিচালক:

                            ${escapeHtml(
                                creator.adminName
                            )}

                        </div>

                        `
                        :
                        ""
                    }


                    <!-- Category -->

                    <div class="creator-category">

                        🎬

                        ${escapeHtml(
                            creator.category ||
                            "Content Creator"
                        )}

                    </div>


                    <!-- Location -->

                    <div class="creator-location">

                        📍

                        ${escapeHtml(
                            creator.location ||
                            "পেকুয়া"
                        )}

                    </div>


                    <!-- Social Links -->

                    ${
                        creator.facebook ||
                        creator.youtube ||
                        creator.whatsapp

                        ?

                        `

                        <div class="creator-links">


                            ${
                                creator.facebook
                                ?

                                `

                                <a
                                    href="${escapeAttribute(
                                        creator.facebook
                                    )}"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    class="creator-link facebook"
                                    onclick="
                                        event.stopPropagation();
                                    "
                                >

                                    Facebook

                                </a>

                                `

                                :

                                ""
                            }


                            ${
                                creator.youtube
                                ?

                                `

                                <a
                                    href="${escapeAttribute(
                                        creator.youtube
                                    )}"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    class="creator-link youtube"
                                    onclick="
                                        event.stopPropagation();
                                    "
                                >

                                    YouTube

                                </a>

                                `

                                :

                                ""
                            }


                            ${
                                creator.whatsapp
                                ?

                                `

                                <a
                                    href="https://wa.me/${String(
                                        creator.whatsapp
                                    ).replace(
                                        /\\D/g,
                                        ""
                                    )}"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    class="creator-link whatsapp"
                                    onclick="
                                        event.stopPropagation();
                                    "
                                >

                                    WhatsApp

                                </a>

                                `

                                :

                                ""
                            }


                        </div>

                        `

                        :

                        ""
                    }


                    <!-- Details -->

                    ${
                        creator.id

                        ?

                        `

                        <a
                            href="creator-details.html?id=${encodeURIComponent(
                                creator.id
                            )}"
                            class="creator-details-btn"
                        >

                            বিস্তারিত দেখুন →

                        </a>

                        `

                        :

                        ""
                    }


                </div>

            `;


            creatorList.appendChild(
                card
            );

        }
    );


    // =====================================
    // Start Animation
    // =====================================

    animateCreatorCards();

}


// =========================================
// Creator Card Scroll Animation
// =========================================

function animateCreatorCards() {

    const cards =
        creatorList.querySelectorAll(
            ".creator-card"
        );


    if (!cards.length) {

        return;

    }


    // =====================================
    // Fallback
    // =====================================

    if (
        !("IntersectionObserver" in window)
    ) {

        cards.forEach(
            card => {

                card.classList.add(
                    "show"
                );

            }
        );

        return;

    }


    // =====================================
    // Observer
    // =====================================

    const observer =
        new IntersectionObserver(
            entries => {

                entries.forEach(
                    entry => {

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

                    }
                );

            },
            {
                threshold: 0.12
            }
        );


    cards.forEach(
        card => {

            observer.observe(
                card
            );

        }
    );

}


// =========================================
// Search
// =========================================

if (creatorSearch) {

    creatorSearch.addEventListener(
        "input",
        () => {

            const keyword =
                creatorSearch.value
                    .trim()
                    .toLowerCase();


            if (!keyword) {

                showCreators(
                    creators
                );

                return;

            }


            const filtered =
                creators.filter(
                    creator => {

                        const pageName =
                            String(
                                creator.pageName ||
                                ""
                            ).toLowerCase();


                        const adminName =
                            String(
                                creator.adminName ||
                                ""
                            ).toLowerCase();


                        const category =
                            String(
                                creator.category ||
                                ""
                            ).toLowerCase();


                        const location =
                            String(
                                creator.location ||
                                ""
                            ).toLowerCase();


                        return (

                            pageName.includes(
                                keyword
                            ) ||

                            adminName.includes(
                                keyword
                            ) ||

                            category.includes(
                                keyword
                            ) ||

                            location.includes(
                                keyword
                            )

                        );

                    }
                );


            showCreators(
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

loadCreators();