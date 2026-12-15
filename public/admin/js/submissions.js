// =========================================
// Smart Pekua Admin
// Submissions Management
// =========================================

import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

import {
    collection,
    getDocs,
    updateDoc,
    doc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


// =========================================
// Variables
// =========================================

let allSubmissions = [];

let selectedSubmission = null;


// =========================================
// Elements
// =========================================

const submissionList =
    document.getElementById("submissionList");

const loadingState =
    document.getElementById("loadingState");

const emptyState =
    document.getElementById("emptyState");

const searchInput =
    document.getElementById("searchInput");

const statusFilter =
    document.getElementById("statusFilter");

const totalSubmissions =
    document.getElementById("totalSubmissions");

const pendingSubmissions =
    document.getElementById("pendingSubmissions");

const processedSubmissions =
    document.getElementById("processedSubmissions");

const detailsModal =
    document.getElementById("detailsModal");

const modalBody =
    document.getElementById("modalBody");

const closeModalBtn =
    document.getElementById("closeModalBtn");

const cancelModalBtn =
    document.getElementById("cancelModalBtn");

const processSubmissionBtn =
    document.getElementById("processSubmissionBtn");

const backBtn =
    document.getElementById("backBtn");

const logoutBtn =
    document.getElementById("logoutBtn");


// =========================================
// Authentication
// =========================================

onAuthStateChanged(auth, (user) => {

    if (!user) {

        window.location.replace(
            "login.html"
        );

        return;
    }

    console.log(
        "Admin authenticated:",
        user.email
    );

    loadSubmissions();

});


// =========================================
// Load Submissions
// =========================================

async function loadSubmissions() {

    showLoading();

    try {

        const snapshot =
            await getDocs(
                collection(
                    db,
                    "submissions"
                )
            );

        allSubmissions = [];

        snapshot.forEach((docSnapshot) => {

            allSubmissions.push({

                id: docSnapshot.id,

                ...docSnapshot.data()

            });

        });


        // Newest first
        allSubmissions.sort(
            sortByDate
        );


        updateSummary();

        renderSubmissions();

    } catch (error) {

        console.error(
            "Load Submissions Error:",
            error
        );

        hideLoading();

        submissionList.innerHTML = "";

        emptyState.style.display =
            "block";

        emptyState.querySelector("h3")
            .textContent =
            "তথ্য লোড করা যায়নি";

        emptyState.querySelector("p")
            .textContent =
            error.message ||
            "আবার চেষ্টা করুন।";

    }

}


// =========================================
// Sort by Date
// =========================================

function sortByDate(a, b) {

    const dateA =
        getSubmissionDate(a);

    const dateB =
        getSubmissionDate(b);

    return dateB - dateA;

}


// =========================================
// Get Submission Date
// =========================================

function getSubmissionDate(data) {

    const possibleFields = [

        "createdAt",
        "submittedAt",
        "timestamp",
        "date",
        "created_at"

    ];

    for (const field of possibleFields) {

        const value =
            data[field];

        if (!value) continue;


        if (
            value &&
            typeof value.toDate === "function"
        ) {

            return value.toDate();

        }


        if (
            value &&
            typeof value.seconds === "number"
        ) {

            return new Date(
                value.seconds * 1000
            );

        }


        const parsed =
            new Date(value);

        if (
            !isNaN(
                parsed.getTime()
            )
        ) {

            return parsed;

        }

    }

    return new Date(0);

}


// =========================================
// Get Status
// =========================================

function getStatus(data) {

    const status =
        String(
            data.status || "Pending"
        )
        .trim()
        .toLowerCase();

    if (
        status === "processed" ||
        status === "resolved" ||
        status === "complete" ||
        status === "completed"
    ) {

        return "processed";

    }

    return "pending";

}


// =========================================
// Update Summary
// =========================================

function updateSummary() {

    const total =
        allSubmissions.length;

    let pending = 0;

    let processed = 0;


    allSubmissions.forEach((item) => {

        if (
            getStatus(item) === "pending"
        ) {

            pending++;

        } else {

            processed++;

        }

    });


    totalSubmissions.textContent =
        total;

    pendingSubmissions.textContent =
        pending;

    processedSubmissions.textContent =
        processed;

}


// =========================================
// Render Submissions
// =========================================

function renderSubmissions() {

    const searchText =
        String(
            searchInput.value || ""
        )
        .trim()
        .toLowerCase();


    const filter =
        statusFilter.value;


    const filtered =
        allSubmissions.filter(
            (item) => {

                const status =
                    getStatus(item);


                // Status filter
                if (
                    filter !== "all" &&
                    status !== filter
                ) {

                    return false;

                }


                // Search
                if (!searchText) {

                    return true;

                }


                const searchableText =
                    Object.values(item)
                        .map(value =>
                            normalizeSearchValue(
                                value
                            )
                        )
                        .join(" ")
                        .toLowerCase();


                return searchableText.includes(
                    searchText
                );

            }
        );


    hideLoading();


    if (filtered.length === 0) {

        submissionList.innerHTML = "";

        emptyState.style.display =
            "block";

        return;

    }


    emptyState.style.display =
        "none";


    submissionList.innerHTML =
        filtered
            .map(
                createSubmissionCard
            )
            .join("");

}


// =========================================
// Normalize Search Value
// =========================================

function normalizeSearchValue(value) {

    if (value === null ||
        value === undefined) {

        return "";

    }


    if (
        value &&
        typeof value.toDate === "function"
    ) {

        return value
            .toDate()
            .toLocaleString("bn-BD");

    }


    if (
        typeof value === "object"
    ) {

        return JSON.stringify(
            value
        );

    }


    return String(value);

}


// =========================================
// Create Submission Card
// =========================================

function createSubmissionCard(item) {

    const status =
        getStatus(item);


    const statusText =
        status === "pending"
            ? "Pending"
            : "Processed";


    const statusClass =
        status === "pending"
            ? "status-pending"
            : "status-processed";


    const title =
        getSubmissionTitle(item);


    const info =
        getSubmissionInfo(item);


    const date =
        formatDate(
            getSubmissionDate(item)
        );


    return `

        <article
            class="submission-card"
            data-id="${escapeAttribute(item.id)}"
        >

            <div class="submission-main">

                <h3 class="submission-title">
                    ${escapeHTML(title)}
                </h3>

                <div class="submission-info">

                    ${info}

                    ${
                        date
                            ? `
                            <span>
                                🕒 ${escapeHTML(date)}
                            </span>
                            `
                            : ""
                    }

                </div>

            </div>


            <span
                class="status-badge ${statusClass}"
            >
                ${statusText}
            </span>


            <button
                type="button"
                class="view-btn"
                data-action="view"
                data-id="${escapeAttribute(item.id)}"
            >
                Details
            </button>

        </article>

    `;

}


// =========================================
// Submission Title
// =========================================

function getSubmissionTitle(item) {

    const possibleFields = [

        "name",
        "title",
        "businessName",
        "subject",
        "category",
        "type"

    ];


    for (const field of possibleFields) {

        if (
            item[field] !== undefined &&
            item[field] !== null &&
            String(item[field]).trim()
        ) {

            return String(
                item[field]
            );

        }

    }


    return "New Submission";

}


// =========================================
// Submission Info
// =========================================

function getSubmissionInfo(item) {

    const fields = [

        {
            keys: ["phone", "mobile", "phoneNumber"],
            icon: "📞"
        },

        {
            keys: ["email"],
            icon: "✉️"
        },

        {
            keys: ["address", "location"],
            icon: "📍"
        }

    ];


    const result = [];


    for (const group of fields) {

        let value = "";


        for (const key of group.keys) {

            if (
                item[key] !== undefined &&
                item[key] !== null &&
                String(item[key]).trim()
            ) {

                value =
                    String(item[key]);

                break;

            }

        }


        if (value) {

            result.push(`

                <span>
                    ${group.icon}
                    ${escapeHTML(value)}
                </span>

            `);

        }

    }


    return result.join("");

}


// =========================================
// Format Date
// =========================================

function formatDate(date) {

    if (
        !date ||
        isNaN(date.getTime()) ||
        date.getTime() === 0
    ) {

        return "";

    }


    try {

        return date.toLocaleString(
            "bn-BD",
            {
                year: "numeric",
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit"
            }
        );

    } catch {

        return date.toLocaleString();

    }

}


// =========================================
// Show Details
// =========================================

function showDetails(id) {

    const item =
        allSubmissions.find(
            submission =>
                submission.id === id
        );


    if (!item) return;


    selectedSubmission = item;


    const status =
        getStatus(item);


    const entries =
        Object.entries(item);


    let html = "";


    entries.forEach(
        ([key, value]) => {

            if (key === "id") return;


            const displayValue =
                formatDetailValue(
                    value
                );


            html += `

                <div class="modal-detail">

                    <span class="modal-detail-label">
                        ${escapeHTML(
                            formatFieldName(key)
                        )}
                    </span>

                    <div class="modal-detail-value">
                        ${escapeHTML(
                            displayValue
                        )}
                    </div>

                </div>

            `;

        }
    );


    if (!html) {

        html = `

            <div class="modal-detail">

                <div class="modal-detail-value">
                    কোনো তথ্য পাওয়া যায়নি।
                </div>

            </div>

        `;

    }


    modalBody.innerHTML = html;


    if (status === "pending") {

        processSubmissionBtn.style.display =
            "block";

        processSubmissionBtn.textContent =
            "Process Submission";

    } else {

        processSubmissionBtn.style.display =
            "none";

    }


    detailsModal.style.display =
        "flex";

}


// =========================================
// Format Detail Value
// =========================================

function formatDetailValue(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "—";

    }


    if (
        value &&
        typeof value.toDate === "function"
    ) {

        return formatDate(
            value.toDate()
        );

    }


    if (
        value &&
        typeof value.seconds === "number"
    ) {

        return formatDate(
            new Date(
                value.seconds * 1000
            )
        );

    }


    if (
        typeof value === "object"
    ) {

        try {

            return JSON.stringify(
                value,
                null,
                2
            );

        } catch {

            return String(value);

        }

    }


    return String(value);

}


// =========================================
// Format Field Name
// =========================================

function formatFieldName(key) {

    const names = {

        name: "নাম",

        phone: "ফোন",

        mobile: "মোবাইল",

        phoneNumber: "ফোন নম্বর",

        email: "ইমেইল",

        address: "ঠিকানা",

        location: "ঠিকানা / লোকেশন",

        title: "শিরোনাম",

        subject: "বিষয়",

        category: "ক্যাটাগরি",

        type: "ধরন",

        message: "বার্তা",

        description: "বিবরণ",

        status: "Status",

        createdAt: "জমা দেওয়ার সময়",

        submittedAt: "জমা দেওয়ার সময়",

        timestamp: "সময়"

    };


    return (
        names[key] ||
        key
            .replace(
                /([A-Z])/g,
                " $1"
            )
            .replace(
                /^./,
                char =>
                    char.toUpperCase()
            )
    );

}


// =========================================
// Process Submission
// =========================================

async function processSelectedSubmission() {

    if (!selectedSubmission) {

        return;

    }


    const confirmed =
        confirm(
            "এই Submission-টি Processed হিসেবে চিহ্নিত করবেন?"
        );


    if (!confirmed) return;


    processSubmissionBtn.disabled =
        true;

    processSubmissionBtn.textContent =
        "Processing...";


    try {

        await updateDoc(

            doc(
                db,
                "submissions",
                selectedSubmission.id
            ),

            {
                status: "Processed"
            }

        );


        // Update local data
        const index =
            allSubmissions.findIndex(
                item =>
                    item.id ===
                    selectedSubmission.id
            );


        if (index !== -1) {

            allSubmissions[index].status =
                "Processed";

        }


        selectedSubmission =
            allSubmissions[index];


        updateSummary();

        renderSubmissions();

        closeModal();


    } catch (error) {

        console.error(
            "Process Submission Error:",
            error
        );

        alert(
            "Submission Process করতে সমস্যা হয়েছে।\n\n" +
            error.message
        );


        processSubmissionBtn.disabled =
            false;

        processSubmissionBtn.textContent =
            "Process Submission";

    }

}


// =========================================
// Close Modal
// =========================================

function closeModal() {

    detailsModal.style.display =
        "none";

    selectedSubmission = null;

    processSubmissionBtn.disabled =
        false;

    processSubmissionBtn.textContent =
        "Process Submission";

}


// =========================================
// Loading
// =========================================

function showLoading() {

    loadingState.style.display =
        "flex";

    emptyState.style.display =
        "none";

}


function hideLoading() {

    loadingState.style.display =
        "none";

}


// =========================================
// HTML Escape
// =========================================

function escapeHTML(value) {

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


function escapeAttribute(value) {

    return escapeHTML(value);

}


// =========================================
// Search
// =========================================

if (searchInput) {

    searchInput.addEventListener(
        "input",
        renderSubmissions
    );

}


// =========================================
// Filter
// =========================================

if (statusFilter) {

    statusFilter.addEventListener(
        "change",
        renderSubmissions
    );

}


// =========================================
// Submission Actions
// =========================================

if (submissionList) {

    submissionList.addEventListener(
        "click",
        (event) => {

            const button =
                event.target.closest(
                    "[data-action]"
                );


            if (!button) return;


            const action =
                button.dataset.action;

            const id =
                button.dataset.id;


            if (
                action === "view"
            ) {

                showDetails(id);

            }

        }
    );

}


// =========================================
// Modal Buttons
// =========================================

if (closeModalBtn) {

    closeModalBtn.addEventListener(
        "click",
        closeModal
    );

}


if (cancelModalBtn) {

    cancelModalBtn.addEventListener(
        "click",
        closeModal
    );

}


if (processSubmissionBtn) {

    processSubmissionBtn.addEventListener(
        "click",
        processSelectedSubmission
    );

}


// =========================================
// Click Outside Modal
// =========================================

if (detailsModal) {

    detailsModal.addEventListener(
        "click",
        (event) => {

            if (
                event.target ===
                detailsModal
            ) {

                closeModal();

            }

        }
    );

}


// =========================================
// Escape Key
// =========================================

document.addEventListener(
    "keydown",
    (event) => {

        if (
            event.key === "Escape" &&
            detailsModal.style.display !==
                "none"
        ) {

            closeModal();

        }

    }
);


// =========================================
// Back Button
// =========================================

if (backBtn) {

    backBtn.addEventListener(
        "click",
        () => {

            window.location.href =
                "dashboard.html";

        }
    );

}


// =========================================
// Logout
// =========================================

if (logoutBtn) {

    logoutBtn.addEventListener(
        "click",
        async () => {

            const confirmed =
                confirm(
                    "আপনি কি Logout করতে চান?"
                );


            if (!confirmed) return;


            try {

                await signOut(auth);

                window.location.replace(
                    "login.html"
                );

            } catch (error) {

                console.error(
                    "Logout Error:",
                    error
                );

                alert(
                    "Logout করতে সমস্যা হয়েছে।"
                );

            }

        }
    );

}