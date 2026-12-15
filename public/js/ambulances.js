// =========================================
// SMART PEKUA
// User Side - Ambulances
// =========================================

import { db } from "./firebase.js";

import {
    collection,
    getDocs,
    query,
    orderBy
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


// =========================================
// Elements
// =========================================

const ambulanceList =
    document.getElementById("ambulanceList");

const ambulanceSearch =
    document.getElementById("ambulanceSearch");


// =========================================
// Data
// =========================================

let ambulances = [];


// =========================================
// Load Ambulances
// =========================================

async function loadAmbulances() {

    if (!ambulanceList) {
        return;
    }


    ambulanceList.innerHTML = `
        <div class="ambulance-loading">
            ⏳ অ্যাম্বুলেন্সের তথ্য লোড হচ্ছে...
        </div>
    `;


    try {

        const ambulanceRef =
            collection(
                db,
                "ambulances"
            );


        const ambulanceQuery =
            query(
                ambulanceRef,
                orderBy(
                    "createdAt",
                    "desc"
                )
            );


        const snapshot =
            await getDocs(
                ambulanceQuery
            );


        ambulances = [];


        snapshot.forEach((item) => {

            const data = item.data();


            // শুধুমাত্র Active অ্যাম্বুলেন্স
            if (
                String(
                    data.status || "Active"
                )
                .trim()
                .toLowerCase()
                === "active"
            ) {

                ambulances.push({

                    id: item.id,

                    ...data

                });

            }

        });


        showAmbulances(
            ambulances
        );


    } catch (error) {

        console.error(
            "Ambulance Firestore Error:",
            error
        );


        // createdAt/orderBy সমস্যা হলে
        // সরাসরি collection থেকে আবার চেষ্টা

        try {

            const snapshot =
                await getDocs(
                    collection(
                        db,
                        "ambulances"
                    )
                );


            ambulances = [];


            snapshot.forEach((item) => {

                const data =
                    item.data();


                if (
                    String(
                        data.status || "Active"
                    )
                    .trim()
                    .toLowerCase()
                    === "active"
                ) {

                    ambulances.push({

                        id: item.id,

                        ...data

                    });

                }

            });


            showAmbulances(
                ambulances
            );


        } catch (fallbackError) {

            console.error(
                "Ambulance Load Error:",
                fallbackError
            );


            ambulanceList.innerHTML = `

                <div class="ambulance-error">

                    <div>
                        ⚠️
                    </div>

                    <h3>
                        অ্যাম্বুলেন্সের তথ্য পাওয়া যাচ্ছে না
                    </h3>

                    <p>
                        ${escapeHtml(
                            fallbackError.message
                        )}
                    </p>

                </div>

            `;

        }

    }

}


// =========================================
// Show Ambulances
// =========================================

function showAmbulances(list) {

    if (!ambulanceList) {
        return;
    }


    ambulanceList.innerHTML = "";


    if (list.length === 0) {

        ambulanceList.innerHTML = `

            <div class="ambulance-empty">

                <div class="ambulance-empty-icon">
                    🚑
                </div>

                <h3>
                    কোনো অ্যাম্বুলেন্স পাওয়া যায়নি
                </h3>

                <p>
                    বর্তমানে কোনো সক্রিয় অ্যাম্বুলেন্স নেই।
                </p>

            </div>

        `;

        return;

    }


    list.forEach((ambulance) => {

        const card =
            document.createElement(
                "div"
            );


        card.className =
            "ambulance-card";


        const favorite =
            typeof isFavorite === "function"
                ? isFavorite(
                    ambulance.id
                )
                : false;


        const image =
            ambulance.ambulanceImage
                ? `images/ambulances/${ambulance.ambulanceImage}`
                : "images/avatar.png";


        card.innerHTML = `

            <button
                class="favorite-btn ${favorite ? "active" : ""}"
                type="button">

                ${favorite ? "❤️" : "🤍"}

            </button>


            <img
                src="${escapeHtml(image)}"
                class="ambulance-image"
                onerror="this.src='images/avatar.png'">


            <div class="ambulance-info">

                <h2 class="ambulance-name">

                    ${escapeHtml(
                        ambulance.name ||
                        "অ্যাম্বুলেন্স"
                    )}

                </h2>


                <div class="ambulance-type">

                    🚑
                    ${escapeHtml(
                        ambulance.type ||
                        "অ্যাম্বুলেন্স"
                    )}

                </div>


                <div class="ambulance-address">

                    📍
                    ${escapeHtml(
                        ambulance.address ||
                        "ঠিকানা উল্লেখ নেই"
                    )}

                </div>


                ${
                    ambulance.time
                    ?
                    `
                    <div class="ambulance-time">

                        🕒
                        ${escapeHtml(
                            ambulance.time
                        )}

                    </div>
                    `
                    :
                    ""
                }


                <div class="ambulance-buttons">

                    <a
                        href="tel:${escapeHtml(
                            ambulance.phone || ""
                        )}"
                        class="call-btn">

                        📞 কল

                    </a>


                    ${
                        ambulance.map
                        ?
                        `
                        <a
                            href="${escapeHtml(
                                ambulance.map
                            )}"
                            target="_blank"
                            rel="noopener"
                            class="map-btn">

                            📍 লোকেশন

                        </a>
                        `
                        :
                        ""
                    }


                    <a
                        href="ambulance-details.html?id=${encodeURIComponent(
                            ambulance.id
                        )}"
                        class="details-btn">

                        বিস্তারিত

                    </a>

                </div>

            </div>

        `;


        // =====================================
        // Favorite Button
        // =====================================

        const favoriteBtn =
            card.querySelector(
                ".favorite-btn"
            );


        if (favoriteBtn) {

            favoriteBtn.addEventListener(
                "click",
                () => {

                    if (
                        typeof favoriteAmbulance ===
                        "function"
                    ) {

                        favoriteAmbulance(
                            {
                                id:
                                    ambulance.id,

                                name:
                                    ambulance.name,

                                image:
                                    ambulance.ambulanceImage,

                                phone:
                                    ambulance.phone,

                                map:
                                    ambulance.map,

                                type:
                                    "🚑 " +
                                    (
                                        ambulance.type ||
                                        "অ্যাম্বুলেন্স"
                                    ),

                                details:
                                    "ambulance-details.html?id=" +
                                    encodeURIComponent(
                                        ambulance.id
                                    )
                            }
                        );

                    }

                    else if (
                        typeof toggleFavorite ===
                        "function"
                    ) {

                        toggleFavorite(
                            {
                                id:
                                    ambulance.id,

                                name:
                                    ambulance.name,

                                image:
                                    ambulance.ambulanceImage,

                                phone:
                                    ambulance.phone,

                                map:
                                    ambulance.map,

                                type:
                                    "🚑 " +
                                    (
                                        ambulance.type ||
                                        "অ্যাম্বুলেন্স"
                                    ),

                                details:
                                    "ambulance-details.html?id=" +
                                    encodeURIComponent(
                                        ambulance.id
                                    )
                            }
                        );

                    }


                    showAmbulances(
                        list
                    );

                }
            );

        }


        ambulanceList.appendChild(
            card
        );

    });

}


// =========================================
// Search
// =========================================

if (ambulanceSearch) {

    ambulanceSearch.addEventListener(
        "input",
        () => {

            const keyword =
                ambulanceSearch.value
                    .trim()
                    .toLowerCase();


            const filtered =
                ambulances.filter(
                    (ambulance) => {

                        const text = [

                            ambulance.name,

                            ambulance.owner,

                            ambulance.type,

                            ambulance.phone,

                            ambulance.address,

                            ambulance.time

                        ]
                        .filter(Boolean)
                        .join(" ")
                        .toLowerCase();


                        return (
                            !keyword ||
                            text.includes(
                                keyword
                            )
                        );

                    }
                );


            showAmbulances(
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
// Start
// =========================================

loadAmbulances();