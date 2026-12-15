// =========================================
// SMART PEKUA
// Admin Complaints
// =========================================

import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

import {
    collection,
    getDocs,
    doc,
    updateDoc,
    query,
    orderBy
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


// =========================================
// Elements
// =========================================

const complaintsList =
    document.getElementById("complaintsList");

const complaintSearch =
    document.getElementById("complaintSearch");

const statusFilter =
    document.getElementById("statusFilter");

const totalComplaints =
    document.getElementById("totalComplaints");

const pendingComplaints =
    document.getElementById("pendingComplaints");

const resolvedComplaints =
    document.getElementById("resolvedComplaints");


// =========================================
// Data
// =========================================

let complaints = [];


// =========================================
// Admin Authentication
// =========================================

onAuthStateChanged(auth, (user) => {

    if (!user) {

        window.location.replace("login.html");

        return;

    }

    loadComplaints();

});


// =========================================
// Load Complaints
// =========================================

async function loadComplaints() {

    if (!complaintsList) {

        console.error(
            "complaintsList পাওয়া যায়নি।"
        );

        return;

    }


    complaintsList.innerHTML = `
        <div class="complaints-loading">
            ⏳ অভিযোগের তথ্য লোড হচ্ছে...
        </div>
    `;


    try {

        const complaintsRef =
            collection(db, "complaints");


        const complaintsQuery =
            query(
                complaintsRef,
                orderBy("createdAt", "desc")
            );


        const snapshot =
            await getDocs(complaintsQuery);


        complaints = [];


        snapshot.forEach((item) => {

            complaints.push({
                id: item.id,
                ...item.data()
            });

        });


        updateStatistics();

        displayComplaints(
            complaints
        );


    } catch (error) {

        console.error(
            "Admin Complaints Load Error:",
            error
        );


        /*
         * createdAt field না থাকা,
         * অথবা orderBy সংক্রান্ত সমস্যা হলে
         * সরাসরি collection থেকে data load করবে।
         */

        try {

            const snapshot =
                await getDocs(
                    collection(db, "complaints")
                );


            complaints = [];


            snapshot.forEach((item) => {

                complaints.push({
                    id: item.id,
                    ...item.data()
                });

            });


            complaints.sort(
                (a, b) => {

                    const dateA =
                        getTimestampMillis(
                            a.createdAt
                        );

                    const dateB =
                        getTimestampMillis(
                            b.createdAt
                        );

                    return dateB - dateA;

                }
            );


            updateStatistics();

            displayComplaints(
                complaints
            );


        } catch (fallbackError) {

            console.error(
                "Complaints Fallback Error:",
                fallbackError
            );


            complaintsList.innerHTML = `

                <div class="complaints-error">

                    <div class="complaints-error-icon">
                        ⚠️
                    </div>

                    <h3>
                        অভিযোগের তথ্য লোড করা যায়নি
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
        complaints.length;


    /*
     * status না থাকলেও সেটাকে Pending
     * হিসেবে ধরা হবে।
     */

    const pending =
        complaints.filter(
            item =>
                String(
                    item.status || "Pending"
                ).toLowerCase()
                === "pending"
        ).length;


    const resolved =
        complaints.filter(
            item =>
                String(
                    item.status || ""
                ).toLowerCase()
                === "resolved"
        ).length;


    if (totalComplaints) {

        totalComplaints.textContent =
            total;

    }


    if (pendingComplaints) {

        pendingComplaints.textContent =
            pending;

    }


    if (resolvedComplaints) {

        resolvedComplaints.textContent =
            resolved;

    }

}


// =========================================
// Display Complaints
// =========================================

function displayComplaints(list) {

    if (!complaintsList) {
        return;
    }


    complaintsList.innerHTML = "";


    if (list.length === 0) {

        complaintsList.innerHTML = `

            <div class="complaints-empty">

                <div class="complaints-empty-icon">
                    📭
                </div>

                <h3>
                    কোনো অভিযোগ পাওয়া যায়নি
                </h3>

                <p>
                    বর্তমানে দেখানোর মতো কোনো অভিযোগ নেই।
                </p>

            </div>

        `;

        return;

    }


    list.forEach((complaint) => {

        const card =
            document.createElement("article");


        card.className =
            "complaint-card";


        /*
         * status না থাকলে Pending
         */

        const status =
            complaint.status || "Pending";


        const isResolved =
            String(status)
                .toLowerCase()
                === "resolved";


        const date =
            formatDate(
                complaint.createdAt
            );


        card.innerHTML = `

            <div class="complaint-card-top">

                <h3 class="complaint-card-title">
                    ${escapeHtml(
                        complaint.subject ||
                        "অভিযোগ"
                    )}
                </h3>


                <span
                    class="complaint-status ${
                        isResolved
                            ? "resolved"
                            : ""
                    }">

                    ${
                        isResolved
                            ? "Resolved"
                            : "Pending"
                    }

                </span>

            </div>


            <div class="complaint-user">

                <span>
                    👤 ${escapeHtml(
                        complaint.name || "নাম নেই"
                    )}
                </span>


                <span>
                    📞 ${escapeHtml(
                        complaint.phone || "নম্বর নেই"
                    )}
                </span>


                ${
                    complaint.email
                    ?
                    `
                        <span>
                            📧 ${escapeHtml(
                                complaint.email
                            )}
                        </span>
                    `
                    :
                    ""
                }


                ${
                    complaint.union
                    ?
                    `
                        <span>
                            📍 ${escapeHtml(
                                complaint.union
                            )}
                        </span>
                    `
                    :
                    ""
                }

            </div>


            ${
                complaint.type
                ?
                `
                    <div class="complaint-type">

                        📂 ${escapeHtml(
                            complaint.type
                        )}

                    </div>
                `
                :
                ""
            }


            <p class="complaint-message">

                ${escapeHtml(
                    complaint.message || ""
                )}

            </p>


            <div class="complaint-date">

                🕒 ${date}

            </div>


            <div class="complaint-admin-actions">

                <button
                    type="button"
                    class="complaint-status-btn ${
                        isResolved
                            ? "pending-action"
                            : "resolve-action"
                    }"
                    data-id="${escapeHtml(
                        complaint.id
                    )}"
                    data-status="${
                        isResolved
                            ? "Pending"
                            : "Resolved"
                    }">

                    ${
                        isResolved
                            ? "↩ Pending করুন"
                            : "✅ সমাধান হয়েছে"
                    }

                </button>

            </div>

        `;


        complaintsList.appendChild(
            card
        );

    });

}


// =========================================
// Search + Filter
// =========================================

function filterComplaints() {

    const keyword =
        complaintSearch
            ? complaintSearch.value
                .trim()
                .toLowerCase()
            : "";


    const selectedStatus =
        statusFilter
            ? statusFilter.value
            : "all";


    const filtered =
        complaints.filter(
            (complaint) => {

                const searchableText = [

                    complaint.name,

                    complaint.phone,

                    complaint.email,

                    complaint.union,

                    complaint.type,

                    complaint.subject,

                    complaint.message

                ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();


                const matchesSearch =
                    !keyword ||
                    searchableText.includes(
                        keyword
                    );


                /*
                 * status না থাকলে Pending ধরা হবে।
                 */

                const actualStatus =
                    complaint.status ||
                    "Pending";


                const matchesStatus =
                    selectedStatus === "all" ||
                    String(actualStatus)
                        .toLowerCase()
                        ===
                    selectedStatus.toLowerCase();


                return (
                    matchesSearch &&
                    matchesStatus
                );

            }
        );


    displayComplaints(
        filtered
    );

}


// =========================================
// Search Event
// =========================================

if (complaintSearch) {

    complaintSearch.addEventListener(
        "input",
        filterComplaints
    );

}


// =========================================
// Status Filter Event
// =========================================

if (statusFilter) {

    statusFilter.addEventListener(
        "change",
        filterComplaints
    );

}


// =========================================
// Change Complaint Status
// =========================================

if (complaintsList) {

    complaintsList.addEventListener(
        "click",
        async (event) => {

            const button =
                event.target.closest(
                    ".complaint-status-btn"
                );


            if (!button) {
                return;
            }


            const complaintId =
                button.dataset.id;


            const newStatus =
                button.dataset.status;


            if (!complaintId) {
                return;
            }


            button.disabled = true;

            button.textContent =
                "⏳ পরিবর্তন হচ্ছে...";


            try {

                await updateDoc(
                    doc(
                        db,
                        "complaints",
                        complaintId
                    ),
                    {
                        status: newStatus
                    }
                );


                const complaint =
                    complaints.find(
                        item =>
                            item.id ===
                            complaintId
                    );


                if (complaint) {

                    complaint.status =
                        newStatus;

                }


                updateStatistics();

                filterComplaints();


            } catch (error) {

                console.error(
                    "Status Update Error:",
                    error
                );


                alert(
                    "❌ স্ট্যাটাস পরিবর্তন করা যায়নি।"
                );


                button.disabled = false;

                button.textContent =
                    newStatus === "Resolved"
                        ? "✅ সমাধান হয়েছে"
                        : "↩ Pending করুন";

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
            Number(timestamp.seconds) *
            1000
        );

    }


    return 0;

}


// =========================================
// Format Date
// =========================================

function formatDate(timestamp) {

    const milliseconds =
        getTimestampMillis(
            timestamp
        );


    if (!milliseconds) {

        return "তারিখ পাওয়া যায়নি";

    }


    const date =
        new Date(milliseconds);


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