// =========================================
// SMART PEKUA
// Admin Advertisements
// =========================================

import { db } from "../../js/firebase.js";

import {
    collection,
    getDocs,
    doc,
    updateDoc,
    deleteDoc,
    query,
    orderBy
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


// =========================================
// Elements
// =========================================

const advertisementsList =
    document.getElementById("advertisementsList");

const advertisementSearch =
    document.getElementById("advertisementSearch");

const advertisementStatusFilter =
    document.getElementById("advertisementStatusFilter");

const totalAdvertisements =
    document.getElementById("totalAdvertisements");

const pendingAdvertisements =
    document.getElementById("pendingAdvertisements");

const approvedAdvertisements =
    document.getElementById("approvedAdvertisements");

const rejectedAdvertisements =
    document.getElementById("rejectedAdvertisements");


// =========================================
// Data
// =========================================

let advertisements = [];


// =========================================
// Load Advertisements
// =========================================

async function loadAdvertisements() {

    if (!advertisementsList) {
        console.error(
            "advertisementsList পাওয়া যায়নি।"
        );
        return;
    }


    advertisementsList.innerHTML = `
        <div class="advertisements-loading">
            ⏳ বিজ্ঞাপনের তথ্য লোড হচ্ছে...
        </div>
    `;


    try {

        const advertisementsRef =
            collection(
                db,
                "advertisements"
            );


        const advertisementsQuery =
            query(
                advertisementsRef,
                orderBy(
                    "createdAt",
                    "desc"
                )
            );


        const snapshot =
            await getDocs(
                advertisementsQuery
            );


        advertisements = [];


        snapshot.forEach((item) => {

            advertisements.push({
                id: item.id,
                ...item.data()
            });

        });


        updateStatistics();

        filterAdvertisements();


    } catch (error) {

        console.error(
            "Advertisement Load Error:",
            error
        );


        // createdAt/orderBy সমস্যা হলে
        // সরাসরি collection থেকে data নেওয়া হবে

        try {

            const snapshot =
                await getDocs(
                    collection(
                        db,
                        "advertisements"
                    )
                );


            advertisements = [];


            snapshot.forEach((item) => {

                advertisements.push({
                    id: item.id,
                    ...item.data()
                });

            });


            advertisements.sort(
                (a, b) => {

                    return (
                        getTimestampMillis(
                            b.createdAt
                        ) -
                        getTimestampMillis(
                            a.createdAt
                        )
                    );

                }
            );


            updateStatistics();

            filterAdvertisements();


        } catch (fallbackError) {

            console.error(
                "Advertisement Fallback Error:",
                fallbackError
            );


            advertisementsList.innerHTML = `

                <div class="advertisements-error">

                    <div class="advertisements-error-icon">
                        ⚠️
                    </div>

                    <h3>
                        বিজ্ঞাপনের তথ্য লোড করা যায়নি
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
// Statistics
// =========================================

function updateStatistics() {

    const total =
        advertisements.length;


    const pending =
        advertisements.filter(
            item =>
                getStatus(item) ===
                "pending"
        ).length;


    const approved =
        advertisements.filter(
            item =>
                getStatus(item) ===
                "approved"
        ).length;


    const rejected =
        advertisements.filter(
            item =>
                getStatus(item) ===
                "rejected"
        ).length;


    if (totalAdvertisements) {

        totalAdvertisements.textContent =
            total;

    }


    if (pendingAdvertisements) {

        pendingAdvertisements.textContent =
            pending;

    }


    if (approvedAdvertisements) {

        approvedAdvertisements.textContent =
            approved;

    }


    if (rejectedAdvertisements) {

        rejectedAdvertisements.textContent =
            rejected;

    }

}


// =========================================
// Get Status
// =========================================

function getStatus(advertisement) {

    return String(
        advertisement.status ||
        "Pending"
    )
    .trim()
    .toLowerCase();

}


// =========================================
// Display Advertisements
// =========================================

function displayAdvertisements(list) {

    if (!advertisementsList) {
        return;
    }


    advertisementsList.innerHTML = "";


    if (list.length === 0) {

        advertisementsList.innerHTML = `

            <div class="advertisements-empty">

                <div class="advertisements-empty-icon">
                    📭
                </div>

                <h3>
                    কোনো বিজ্ঞাপনের আবেদন পাওয়া যায়নি
                </h3>

                <p>
                    বর্তমানে দেখানোর মতো কোনো আবেদন নেই।
                </p>

            </div>

        `;

        return;

    }


    list.forEach((advertisement) => {

        const card =
            document.createElement(
                "article"
            );


        card.className =
            "advertisement-card";


        const status =
            getStatus(
                advertisement
            );


        let statusText =
            "Pending";


        let statusClass =
            "";


        if (status === "approved") {

            statusText =
                "Approved";

            statusClass =
                "approved";

        }

        else if (status === "rejected") {

            statusText =
                "Rejected";

            statusClass =
                "rejected";

        }


        const date =
            formatDate(
                advertisement.createdAt
            );


        card.innerHTML = `

            <!-- Card Top -->

            <div class="advertisement-card-top">

                <h3 class="advertisement-card-title">

                    ${escapeHtml(
                        advertisement.subject ||
                        "বিজ্ঞাপনের আবেদন"
                    )}

                </h3>


                <span
                    class="advertisement-status ${statusClass}">

                    ${statusText}

                </span>

            </div>


            <!-- Business -->

            <div class="advertisement-business">

                <strong>

                    ${escapeHtml(
                        advertisement.businessName ||
                        "ব্যবসার নাম নেই"
                    )}

                </strong>


                <span>

                    📢 ${escapeHtml(
                        advertisement.advertisementType ||
                        "ধরন উল্লেখ নেই"
                    )}

                </span>

            </div>


            <!-- Contact Information -->

            <div class="advertisement-details">


                <div class="advertisement-info-row">

                    <span class="advertisement-info-label">
                        👤 যোগাযোগকারী:
                    </span>

                    <span>
                        ${escapeHtml(
                            advertisement.contactName ||
                            "নাম নেই"
                        )}
                    </span>

                </div>


                <div class="advertisement-info-row">

                    <span class="advertisement-info-label">
                        📞 মোবাইল:
                    </span>

                    <span>
                        ${escapeHtml(
                            advertisement.phone ||
                            "নম্বর নেই"
                        )}
                    </span>

                </div>


                ${
                    advertisement.email
                    ?
                    `
                        <div class="advertisement-info-row">

                            <span class="advertisement-info-label">
                                📧 ইমেইল:
                            </span>

                            <span>
                                ${escapeHtml(
                                    advertisement.email
                                )}
                            </span>

                        </div>
                    `
                    :
                    ""
                }


                <div class="advertisement-info-row">

                    <span class="advertisement-info-label">
                        📍 ঠিকানা:
                    </span>

                    <span>
                        ${escapeHtml(
                            advertisement.address ||
                            "ঠিকানা নেই"
                        )}
                    </span>

                </div>


                <div class="advertisement-info-row">

                    <span class="advertisement-info-label">
                        ⏱️ সময়কাল:
                    </span>

                    <span>
                        ${escapeHtml(
                            advertisement.duration ||
                            "উল্লেখ নেই"
                        )}
                    </span>

                </div>


            </div>


            <!-- Description -->

            <p class="advertisement-description">

                ${escapeHtml(
                    advertisement.description ||
                    ""
                )}

            </p>


            <!-- Image Name -->

            ${
                advertisement.imageName
                ?
                `
                    <div class="advertisement-image-name">

                        📷 ছবি:
                        ${escapeHtml(
                            advertisement.imageName
                        )}

                    </div>
                `
                :
                ""
            }


            <!-- Date -->

            <div class="advertisement-date">

                🕒 ${date}

            </div>


            <!-- Admin Actions -->

            <div class="advertisement-admin-actions">


                ${
                    status !== "approved"
                    ?
                    `
                        <button
                            type="button"
                            class="advertisement-action-btn approve-action"
                            data-id="${escapeHtml(
                                advertisement.id
                            )}"
                            data-status="Approved">

                            ✅ Approve

                        </button>
                    `
                    :
                    `
                        <button
                            type="button"
                            class="advertisement-action-btn pending-action"
                            data-id="${escapeHtml(
                                advertisement.id
                            )}"
                            data-status="Pending">

                            ↩ Pending

                        </button>
                    `
                }


                ${
                    status !== "rejected"
                    ?
                    `
                        <button
                            type="button"
                            class="advertisement-action-btn reject-action"
                            data-id="${escapeHtml(
                                advertisement.id
                            )}"
                            data-status="Rejected">

                            ❌ Reject

                        </button>
                    `
                    :
                    ""
                }


                <button
                    type="button"
                    class="advertisement-action-btn delete-action"
                    data-id="${escapeHtml(
                        advertisement.id
                    )}">

                    🗑️ মুছুন

                </button>


            </div>

        `;


        advertisementsList.appendChild(
            card
        );

    });

}


// =========================================
// Search + Filter
// =========================================

function filterAdvertisements() {

    const keyword =
        advertisementSearch
            ?
            advertisementSearch.value
                .trim()
                .toLowerCase()
            :
            "";


    const selectedStatus =
        advertisementStatusFilter
            ?
            advertisementStatusFilter.value
            :
            "all";


    const filtered =
        advertisements.filter(
            (advertisement) => {

                const searchableText = [

                    advertisement.businessName,

                    advertisement.contactName,

                    advertisement.phone,

                    advertisement.email,

                    advertisement.address,

                    advertisement.advertisementType,

                    advertisement.subject,

                    advertisement.description,

                    advertisement.duration

                ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();


                const matchesSearch =
                    !keyword ||
                    searchableText.includes(
                        keyword
                    );


                const matchesStatus =
                    selectedStatus === "all" ||
                    getStatus(
                        advertisement
                    ) ===
                    selectedStatus
                        .toLowerCase();


                return (
                    matchesSearch &&
                    matchesStatus
                );

            }
        );


    displayAdvertisements(
        filtered
    );

}


// =========================================
// Search
// =========================================

if (advertisementSearch) {

    advertisementSearch.addEventListener(
        "input",
        filterAdvertisements
    );

}


// =========================================
// Status Filter
// =========================================

if (advertisementStatusFilter) {

    advertisementStatusFilter.addEventListener(
        "change",
        filterAdvertisements
    );

}


// =========================================
// Admin Actions
// =========================================

if (advertisementsList) {

    advertisementsList.addEventListener(
        "click",
        async (event) => {

            const button =
                event.target.closest(
                    ".advertisement-action-btn"
                );


            if (!button) {
                return;
            }


            const advertisementId =
                button.dataset.id;


            if (!advertisementId) {
                return;
            }


            // =================================
            // Delete
            // =================================

            if (
                button.classList.contains(
                    "delete-action"
                )
            ) {

                const confirmDelete =
                    confirm(
                        "আপনি কি এই বিজ্ঞাপনের আবেদনটি মুছে ফেলতে চান?"
                    );


                if (!confirmDelete) {
                    return;
                }


                button.disabled = true;

                button.textContent =
                    "⏳ মুছে ফেলা হচ্ছে...";


                try {

                    await deleteDoc(
                        doc(
                            db,
                            "advertisements",
                            advertisementId
                        )
                    );


                    advertisements =
                        advertisements.filter(
                            item =>
                                item.id !==
                                advertisementId
                        );


                    updateStatistics();

                    filterAdvertisements();


                } catch (error) {

                    console.error(
                        "Advertisement Delete Error:",
                        error
                    );


                    alert(
                        "❌ বিজ্ঞাপনটি মুছে ফেলা যায়নি।"
                    );


                    button.disabled =
                        false;

                    button.textContent =
                        "🗑️ মুছুন";

                }


                return;

            }


            // =================================
            // Status
            // =================================

            const newStatus =
                button.dataset.status;


            if (!newStatus) {
                return;
            }


            button.disabled =
                true;


            button.textContent =
                "⏳ পরিবর্তন হচ্ছে...";


            try {

                await updateDoc(
                    doc(
                        db,
                        "advertisements",
                        advertisementId
                    ),
                    {
                        status:
                            newStatus
                    }
                );


                const advertisement =
                    advertisements.find(
                        item =>
                            item.id ===
                            advertisementId
                    );


                if (advertisement) {

                    advertisement.status =
                        newStatus;

                }


                updateStatistics();

                filterAdvertisements();


            } catch (error) {

                console.error(
                    "Advertisement Status Error:",
                    error
                );


                alert(
                    "❌ বিজ্ঞাপনের স্ট্যাটাস পরিবর্তন করা যায়নি।"
                );


                button.disabled =
                    false;


                button.textContent =
                    newStatus === "Approved"
                        ? "✅ Approve"
                        : newStatus === "Rejected"
                            ? "❌ Reject"
                            : "↩ Pending";

            }

        }
    );

}


// =========================================
// Timestamp → Milliseconds
// =========================================

function getTimestampMillis(
    timestamp
) {

    if (!timestamp) {
        return 0;
    }


    if (
        typeof timestamp.toMillis ===
        "function"
    ) {

        return timestamp.toMillis();

    }


    if (
        timestamp.seconds !== undefined
    ) {

        return (
            Number(
                timestamp.seconds
            ) * 1000
        );

    }


    return 0;

}


// =========================================
// Format Date
// =========================================

function formatDate(
    timestamp
) {

    const milliseconds =
        getTimestampMillis(
            timestamp
        );


    if (!milliseconds) {

        return "তারিখ পাওয়া যায়নি";

    }


    const date =
        new Date(
            milliseconds
        );


    return date.toLocaleString(
        "bn-BD",
        {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit"
        }
    );

}


// =========================================
// Escape HTML
// =========================================

function escapeHtml(
    value
) {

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

loadAdvertisements();