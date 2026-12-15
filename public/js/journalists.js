// =========================================
// SMART PEKUA
// Journalists List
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
// Firestore Collection
// =========================================

const journalistsCollection =
    collection(db, "journalists");


// =========================================
// Elements
// =========================================

const journalistsList =
    document.getElementById("journalistsList");

const searchJournalist =
    document.getElementById("searchJournalist");


// =========================================
// All Journalists
// =========================================

let allJournalists = [
    ...staticJournalists
];


// =========================================
// Load Firestore Journalists
// =========================================

async function loadFirestoreJournalists() {

    try {

        const snapshot =
            await getDocs(
                journalistsCollection
            );


        const firestoreJournalists = [];


        snapshot.forEach((item) => {

            const data =
                item.data();


            firestoreJournalists.push({

                id:
                    item.id,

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

            });

        });


        // =====================================
        // Combine Static + Firestore
        // =====================================

        allJournalists = [
            ...staticJournalists,
            ...firestoreJournalists
        ];


        showJournalists(
            allJournalists
        );


    } catch (error) {

        console.error(
            "Firestore Journalists Load Error:",
            error
        );


        // Firestore কাজ না করলেও
        // পুরনো সাংবাদিকদের দেখাবে

        allJournalists = [
            ...staticJournalists
        ];


        showJournalists(
            allJournalists
        );

    }

}


// =========================================
// Show Journalists
// =========================================

function showJournalists(list) {

    if (!journalistsList) {
        return;
    }


    journalistsList.innerHTML = "";


    // No result

    if (list.length === 0) {

        journalistsList.innerHTML = `

            <div class="empty-message">

                😔 কোনো সাংবাদিক পাওয়া যায়নি।

            </div>

        `;

        return;
    }


    // Cards

    list.forEach((journalist) => {

        const card =
            document.createElement("a");


        card.href =
            `journalist-details.html?id=${encodeURIComponent(
                journalist.id
            )}`;


        card.className =
            "journalist-card";


        // =====================================
        // Image
        // =====================================

        const image =
            journalist.image ||
            "images/default-journalist.png";


        card.innerHTML = `

            <div class="journalist-photo">

                <img
                    src="${escapeAttribute(image)}"
                    alt="${escapeAttribute(
                        journalist.name
                    )}"
                    loading="lazy"
                >

            </div>


            <div class="journalist-content">

                <h3>
                    ${escapeHtml(
                        journalist.name
                    )}
                </h3>


                ${
                    journalist.media
                    ?
                    `
                    <p class="journalist-media">

                        📰 ${escapeHtml(
                            journalist.media
                        )}

                    </p>
                    `
                    :
                    ""
                }


                ${
                    journalist.designation
                    ?
                    `
                    <p class="journalist-media">

                        💼 ${escapeHtml(
                            journalist.designation
                        )}

                    </p>
                    `
                    :
                    ""
                }


                ${
                    journalist.area
                    ?
                    `
                    <p class="journalist-media">

                        📍 ${escapeHtml(
                            journalist.area
                        )}

                    </p>
                    `
                    :
                    ""
                }


                <span class="journalist-details-btn">

                    বিস্তারিত দেখুন →

                </span>

            </div>

        `;


        journalistsList.appendChild(
            card
        );

    });

}


// =========================================
// Search
// =========================================

if (searchJournalist) {

    searchJournalist.addEventListener(
        "input",
        function () {

            const keyword =
                this.value
                    .trim()
                    .toLowerCase();


            if (!keyword) {

                showJournalists(
                    allJournalists
                );

                return;
            }


            const filtered =
                allJournalists.filter(
                    (journalist) => {

                        return (

                            (
                                journalist.name ||
                                ""
                            )
                            .toLowerCase()
                            .includes(keyword)

                            ||

                            (
                                journalist.media ||
                                ""
                            )
                            .toLowerCase()
                            .includes(keyword)

                            ||

                            (
                                journalist.phone ||
                                ""
                            )
                            .includes(keyword)

                            ||

                            (
                                journalist.area ||
                                ""
                            )
                            .toLowerCase()
                            .includes(keyword)

                        );

                    }
                );


            showJournalists(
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

showJournalists(
    staticJournalists
);


loadFirestoreJournalists();