// =========================================
// SMART PEKUA
// Admin Ambulances
// =========================================

import { db } from "../../js/firebase.js";

import {
    collection,
    addDoc,
    getDocs,
    doc,
    updateDoc,
    deleteDoc,
    serverTimestamp,
    query,
    orderBy
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


// =========================================
// Elements
// =========================================

const ambulanceForm =
    document.getElementById("ambulanceForm");

const ambulanceFormSection =
    document.getElementById("ambulanceFormSection");

const showAddFormBtn =
    document.getElementById("showAddFormBtn");

const closeFormBtn =
    document.getElementById("closeFormBtn");

const cancelFormBtn =
    document.getElementById("cancelFormBtn");

const saveAmbulanceBtn =
    document.getElementById("saveAmbulanceBtn");

const formTitle =
    document.getElementById("formTitle");

const ambulanceSearch =
    document.getElementById("ambulanceSearch");

const ambulancesList =
    document.getElementById("ambulancesList");

const totalAmbulances =
    document.getElementById("totalAmbulances");

const activeAmbulances =
    document.getElementById("activeAmbulances");

const inactiveAmbulances =
    document.getElementById("inactiveAmbulances");


// =========================================
// Data
// =========================================

let ambulances = [];


// =========================================
// Show Form
// =========================================

function showForm(editData = null) {

    ambulanceFormSection.style.display =
        "block";


    if (editData) {

        formTitle.textContent =
            "✏️ অ্যাম্বুলেন্স সম্পাদনা";

        document.getElementById("ambulanceId").value =
            editData.id;

        document.getElementById("name").value =
            editData.name || "";

        document.getElementById("owner").value =
            editData.owner || "";

        document.getElementById("type").value =
            editData.type || "";

        document.getElementById("phone").value =
            editData.phone || "";

        document.getElementById("address").value =
            editData.address || "";

        document.getElementById("time").value =
            editData.time || "";

        document.getElementById("map").value =
            editData.map || "";

        document.getElementById("ambulanceImage").value =
            editData.ambulanceImage || "";

        document.getElementById("ownerImage").value =
            editData.ownerImage || "";

        document.getElementById("status").value =
            editData.status || "Active";

    } else {

        formTitle.textContent =
            "➕ নতুন অ্যাম্বুলেন্স";

        ambulanceForm.reset();

        document.getElementById("ambulanceId").value =
            "";

        document.getElementById("status").value =
            "Active";

    }


    window.scrollTo({
        top:
            ambulanceFormSection.offsetTop - 15,
        behavior: "smooth"
    });

}


// =========================================
// Hide Form
// =========================================

function hideForm() {

    ambulanceFormSection.style.display =
        "none";

    ambulanceForm.reset();

    document.getElementById("ambulanceId").value =
        "";

    formTitle.textContent =
        "➕ নতুন অ্যাম্বুলেন্স";

}


// =========================================
// Add Button
// =========================================

if (showAddFormBtn) {

    showAddFormBtn.addEventListener(
        "click",
        () => {

            showForm();

        }
    );

}


// =========================================
// Close Buttons
// =========================================

if (closeFormBtn) {

    closeFormBtn.addEventListener(
        "click",
        hideForm
    );

}


if (cancelFormBtn) {

    cancelFormBtn.addEventListener(
        "click",
        hideForm
    );

}


// =========================================
// Load Ambulances
// =========================================

async function loadAmbulances() {

    if (!ambulancesList) {
        return;
    }


    ambulancesList.innerHTML = `

        <div class="ambulances-loading">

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

            ambulances.push({

                id: item.id,

                ...item.data()

            });

        });


        updateStatistics();

        filterAmbulances();


    } catch (error) {

        console.error(
            "Ambulance Load Error:",
            error
        );


        // Fallback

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

                ambulances.push({

                    id: item.id,

                    ...item.data()

                });

            });


            updateStatistics();

            filterAmbulances();


        } catch (fallbackError) {

            console.error(
                "Ambulance Fallback Error:",
                fallbackError
            );


            ambulancesList.innerHTML = `

                <div class="ambulances-error">

                    ⚠️ অ্যাম্বুলেন্সের তথ্য লোড করা যায়নি।

                    <br><br>

                    ${escapeHtml(
                        fallbackError.message
                    )}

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
        ambulances.length;


    const active =
        ambulances.filter(
            item =>
                getStatus(item) ===
                "active"
        ).length;


    const inactive =
        ambulances.filter(
            item =>
                getStatus(item) ===
                "inactive"
        ).length;


    totalAmbulances.textContent =
        total;

    activeAmbulances.textContent =
        active;

    inactiveAmbulances.textContent =
        inactive;

}


// =========================================
// Status
// =========================================

function getStatus(item) {

    return String(
        item.status || "Active"
    )
    .trim()
    .toLowerCase();

}


// =========================================
// Display
// =========================================

function displayAmbulances(list) {

    ambulancesList.innerHTML = "";


    if (list.length === 0) {

        ambulancesList.innerHTML = `

            <div class="ambulances-empty">

                <div class="ambulances-empty-icon">
                    🚑
                </div>

                <h3>
                    কোনো অ্যাম্বুলেন্স পাওয়া যায়নি
                </h3>

                <p>
                    নতুন অ্যাম্বুলেন্স যোগ করতে উপরের
                    বাটনে চাপ দিন।
                </p>

            </div>

        `;

        return;

    }


    list.forEach((ambulance) => {

        const card =
            document.createElement(
                "article"
            );


        card.className =
            "ambulance-admin-card";


        const status =
            getStatus(ambulance);


        const statusText =
            status === "active"
                ? "Active"
                : "Inactive";


        card.innerHTML = `

            <div class="ambulance-admin-top">

                <div>

                    <h3 class="ambulance-admin-name">

                        ${escapeHtml(
                            ambulance.name ||
                            "নাম নেই"
                        )}

                    </h3>

                    <div class="ambulance-admin-type">

                        🚑 ${escapeHtml(
                            ambulance.type ||
                            "ধরন উল্লেখ নেই"
                        )}

                    </div>

                </div>


                <span
                    class="ambulance-status ${status}">

                    ${statusText}

                </span>

            </div>


            <div class="ambulance-admin-info">

                ${
                    ambulance.owner
                    ?
                    `
                    <div class="ambulance-info-row">

                        👤 মালিক:
                        ${escapeHtml(
                            ambulance.owner
                        )}

                    </div>
                    `
                    :
                    ""
                }


                <div class="ambulance-info-row">

                    📞
                    ${escapeHtml(
                        ambulance.phone ||
                        "নম্বর নেই"
                    )}

                </div>


                <div class="ambulance-info-row">

                    📍
                    ${escapeHtml(
                        ambulance.address ||
                        "ঠিকানা নেই"
                    )}

                </div>


                ${
                    ambulance.time
                    ?
                    `
                    <div class="ambulance-info-row">

                        🕒
                        ${escapeHtml(
                            ambulance.time
                        )}

                    </div>
                    `
                    :
                    ""
                }

            </div>


            <div class="ambulance-admin-actions">

                <button
                    type="button"
                    class="ambulance-action-btn edit-action"
                    data-id="${escapeHtml(
                        ambulance.id
                    )}">

                    ✏️ Edit

                </button>


                <button
                    type="button"
                    class="ambulance-action-btn toggle-action"
                    data-id="${escapeHtml(
                        ambulance.id
                    )}"
                    data-status="${
                        status === "active"
                            ? "Inactive"
                            : "Active"
                    }">

                    ${
                        status === "active"
                            ? "⛔ নিষ্ক্রিয়"
                            : "✅ সক্রিয়"
                    }

                </button>


                <button
                    type="button"
                    class="ambulance-action-btn delete-action"
                    data-id="${escapeHtml(
                        ambulance.id
                    )}">

                    🗑️ মুছুন

                </button>

            </div>

        `;


        ambulancesList.appendChild(
            card
        );

    });

}


// =========================================
// Search
// =========================================

function filterAmbulances() {

    const keyword =
        ambulanceSearch
            ?
            ambulanceSearch.value
                .trim()
                .toLowerCase()
            :
            "";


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
                    text.includes(keyword)
                );

            }
        );


    displayAmbulances(
        filtered
    );

}


if (ambulanceSearch) {

    ambulanceSearch.addEventListener(
        "input",
        filterAmbulances
    );

}


// =========================================
// Save
// =========================================

if (ambulanceForm) {

    ambulanceForm.addEventListener(
        "submit",
        async (event) => {

            event.preventDefault();


            const id =
                document
                    .getElementById(
                        "ambulanceId"
                    )
                    .value
                    .trim();


            const name =
                document
                    .getElementById("name")
                    .value
                    .trim();


            const owner =
                document
                    .getElementById("owner")
                    .value
                    .trim();


            const type =
                document
                    .getElementById("type")
                    .value;


            const phone =
                document
                    .getElementById("phone")
                    .value
                    .trim();


            const address =
                document
                    .getElementById("address")
                    .value
                    .trim();


            const time =
                document
                    .getElementById("time")
                    .value
                    .trim();


            const map =
                document
                    .getElementById("map")
                    .value
                    .trim();


            const ambulanceImage =
                document
                    .getElementById(
                        "ambulanceImage"
                    )
                    .value
                    .trim();


            const ownerImage =
                document
                    .getElementById(
                        "ownerImage"
                    )
                    .value
                    .trim();


            const status =
                document
                    .getElementById("status")
                    .value;


            if (
                !name ||
                !type ||
                !phone ||
                !address
            ) {

                alert(
                    "অনুগ্রহ করে প্রয়োজনীয় তথ্য পূরণ করুন।"
                );

                return;

            }


            if (
                !/^01\d{9}$/.test(phone)
            ) {

                alert(
                    "সঠিক মোবাইল নম্বর লিখুন।"
                );

                return;

            }


            saveAmbulanceBtn.disabled =
                true;

            saveAmbulanceBtn.textContent =
                "⏳ সংরক্ষণ হচ্ছে...";


            const data = {

                name,

                owner,

                type,

                phone,

                address,

                time,

                map,

                ambulanceImage,

                ownerImage,

                status

            };


            try {

                if (id) {

                    // Edit

                    await updateDoc(
                        doc(
                            db,
                            "ambulances",
                            id
                        ),
                        data
                    );

                    alert(
                        "✅ অ্যাম্বুলেন্সের তথ্য আপডেট হয়েছে।"
                    );

                } else {

                    // Add

                    await addDoc(
                        collection(
                            db,
                            "ambulances"
                        ),
                        {

                            ...data,

                            createdAt:
                                serverTimestamp()

                        }
                    );

                    alert(
                        "✅ নতুন অ্যাম্বুলেন্স যোগ হয়েছে।"
                    );

                }


                hideForm();

                await loadAmbulances();


            } catch (error) {

                console.error(
                    "Ambulance Save Error:",
                    error
                );


                alert(
                    "❌ তথ্য সংরক্ষণ করা যায়নি।"
                );

            }


            saveAmbulanceBtn.disabled =
                false;

            saveAmbulanceBtn.textContent =
                "💾 সংরক্ষণ করুন";

        }
    );

}


// =========================================
// Actions
// =========================================

if (ambulancesList) {

    ambulancesList.addEventListener(
        "click",
        async (event) => {

            const button =
                event.target.closest(
                    ".ambulance-action-btn"
                );


            if (!button) {
                return;
            }


            const id =
                button.dataset.id;


            if (!id) {
                return;
            }


            const ambulance =
                ambulances.find(
                    item =>
                        item.id === id
                );


            if (!ambulance) {
                return;
            }


            // =================================
            // Edit
            // =================================

            if (
                button.classList.contains(
                    "edit-action"
                )
            ) {

                showForm(
                    ambulance
                );

                return;

            }


            // =================================
            // Toggle
            // =================================

            if (
                button.classList.contains(
                    "toggle-action"
                )
            ) {

                const newStatus =
                    button.dataset.status;


                button.disabled =
                    true;


                try {

                    await updateDoc(
                        doc(
                            db,
                            "ambulances",
                            id
                        ),
                        {
                            status:
                                newStatus
                        }
                    );


                    ambulance.status =
                        newStatus;


                    updateStatistics();

                    filterAmbulances();


                } catch (error) {

                    console.error(
                        "Ambulance Status Error:",
                        error
                    );


                    alert(
                        "❌ স্ট্যাটাস পরিবর্তন করা যায়নি।"
                    );


                    button.disabled =
                        false;

                }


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

                const confirmed =
                    confirm(
                        "আপনি কি এই অ্যাম্বুলেন্সটি মুছে ফেলতে চান?"
                    );


                if (!confirmed) {
                    return;
                }


                button.disabled =
                    true;


                button.textContent =
                    "⏳ মুছছে...";


                try {

                    await deleteDoc(
                        doc(
                            db,
                            "ambulances",
                            id
                        )
                    );


                    ambulances =
                        ambulances.filter(
                            item =>
                                item.id !== id
                        );


                    updateStatistics();

                    filterAmbulances();


                } catch (error) {

                    console.error(
                        "Ambulance Delete Error:",
                        error
                    );


                    alert(
                        "❌ অ্যাম্বুলেন্স মুছে ফেলা যায়নি।"
                    );


                    button.disabled =
                        false;

                    button.textContent =
                        "🗑️ মুছুন";

                }

            }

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