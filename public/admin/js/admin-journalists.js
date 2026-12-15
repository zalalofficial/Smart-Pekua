// =========================================
// SMART PEKUA
// Admin - Journalists
// =========================================

import { db } from "../../js/firebase.js";

import {
    collection,
    addDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    doc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


// =========================================
// Firestore
// =========================================

const journalistsCollection =
    collection(db, "journalists");


// =========================================
// Elements
// =========================================

const form =
    document.getElementById("journalistForm");

const formTitle =
    document.getElementById("formTitle");

const saveBtn =
    document.getElementById("saveJournalistBtn");

const cancelBtn =
    document.getElementById("cancelEditBtn");

const list =
    document.getElementById("adminJournalistsList");

const count =
    document.getElementById("journalistCount");

const imageInput =
    document.getElementById("journalistImage");

const imagePreview =
    document.getElementById(
        "journalistImagePreview"
    );


// =========================================
// Form Fields
// =========================================

const nameInput =
    document.getElementById("journalistName");

const mediaInput =
    document.getElementById("journalistMedia");

const designationInput =
    document.getElementById(
        "journalistDesignation"
    );

const areaInput =
    document.getElementById("journalistArea");

const phoneInput =
    document.getElementById("journalistPhone");

const facebookInput =
    document.getElementById(
        "journalistFacebook"
    );

const descriptionInput =
    document.getElementById(
        "journalistDescription"
    );


// =========================================
// Edit State
// =========================================

let editingId = null;


// =========================================
// Load Journalists
// =========================================

async function loadJournalists() {

    list.innerHTML = `
        <div class="admin-loading">
            <div>⏳</div>
            তথ্য লোড হচ্ছে...
        </div>
    `;

    try {

        const snapshot =
            await getDocs(
                journalistsCollection
            );


        list.innerHTML = "";


        count.textContent =
            `${snapshot.size} জন`;


        if (snapshot.empty) {

            showEmpty();

            return;

        }


        snapshot.forEach((item) => {

            createJournalistCard(
                item.id,
                item.data()
            );

        });


    } catch (error) {

        console.error(
            "Journalists Load Error:",
            error
        );


        list.innerHTML = `
            <div class="admin-journalists-error">

                <div class="admin-journalists-error-icon">
                    ⚠️
                </div>

                তথ্য লোড করা যায়নি

            </div>
        `;

    }

}


// =========================================
// Create Journalist Card
// =========================================

function createJournalistCard(
    id,
    journalist
) {

    const card =
        document.createElement("article");


    card.className =
        "admin-journalist-card";


    // =====================================
    // Image
    // =====================================

    const imageBox =
        document.createElement("div");


    imageBox.className =
        "admin-journalist-card-image";


    if (journalist.image) {

        const img =
            document.createElement("img");


        img.src =
            journalist.image;


        img.alt =
            journalist.name || "সাংবাদিক";


        img.loading =
            "lazy";


        img.onerror = () => {

            img.style.display =
                "none";

            imageBox.textContent =
                "📰";

        };


        imageBox.appendChild(img);

    } else {

        imageBox.textContent =
            "📰";

    }


    // =====================================
    // Info
    // =====================================

    const info =
        document.createElement("div");


    info.className =
        "admin-journalist-card-info";


    const name =
        document.createElement("h3");


    name.textContent =
        journalist.name ||
        "নাম উল্লেখ নেই";


    info.appendChild(name);


    if (journalist.media) {

        const media =
            document.createElement("p");


        media.textContent =
            `🏢 ${journalist.media}`;


        info.appendChild(media);

    }


    if (journalist.designation) {

        const designation =
            document.createElement("p");


        designation.textContent =
            `💼 ${journalist.designation}`;


        info.appendChild(designation);

    }


    if (journalist.area) {

        const area =
            document.createElement("p");


        area.className =
            "journalist-area";


        area.textContent =
            `📍 ${journalist.area}`;


        info.appendChild(area);

    }


    if (journalist.phone) {

        const phone =
            document.createElement("p");


        phone.textContent =
            `📞 ${journalist.phone}`;


        info.appendChild(phone);

    }


    // =====================================
    // Action Buttons
    // =====================================

    const actions =
        document.createElement("div");


    actions.className =
        "admin-journalist-actions";


    const editBtn =
        document.createElement("button");


    editBtn.type =
        "button";


    editBtn.className =
        "admin-journalist-edit-btn";


    editBtn.textContent =
        "✏️ Edit";


    editBtn.addEventListener(
        "click",
        () => {

            startEdit(
                id,
                journalist
            );

        }
    );


    const deleteBtn =
        document.createElement("button");


    deleteBtn.type =
        "button";


    deleteBtn.className =
        "admin-journalist-delete-btn";


    deleteBtn.textContent =
        "🗑️ Delete";


    deleteBtn.addEventListener(
        "click",
        () => {

            deleteJournalist(
                id,
                journalist.name
            );

        }
    );


    actions.appendChild(editBtn);

    actions.appendChild(deleteBtn);


    // =====================================
    // Card
    // =====================================

    card.appendChild(imageBox);

    card.appendChild(info);

    card.appendChild(actions);


    list.appendChild(card);

}


// =========================================
// Add Journalist
// =========================================

form.addEventListener(
    "submit",
    async (event) => {

        event.preventDefault();


        const name =
            nameInput.value.trim();


        if (!name) {

            alert(
                "সাংবাদিকের নাম লিখুন।"
            );

            nameInput.focus();

            return;

        }


        const data = {

            name: name,

            image:
                imageInput.value.trim(),

            media:
                mediaInput.value.trim(),

            designation:
                designationInput.value.trim(),

            area:
                areaInput.value.trim(),

            phone:
                phoneInput.value.trim(),

            facebook:
                facebookInput.value.trim(),

            description:
                descriptionInput.value.trim()

        };


        saveBtn.disabled = true;

        saveBtn.textContent =
            "⏳ সংরক্ষণ হচ্ছে...";


        try {

            if (editingId) {

                // =================================
                // Update
                // =================================

                const journalistRef =
                    doc(
                        db,
                        "journalists",
                        editingId
                    );


                await updateDoc(
                    journalistRef,
                    data
                );


                alert(
                    "সাংবাদিকের তথ্য আপডেট হয়েছে।"
                );


            } else {

                // =================================
                // Add
                // =================================

                await addDoc(
                    journalistsCollection,
                    data
                );


                alert(
                    "সাংবাদিক সফলভাবে যোগ হয়েছে।"
                );

            }


            resetForm();

            await loadJournalists();


        } catch (error) {

            console.error(
                "Save Journalist Error:",
                error
            );


            alert(
                "তথ্য সংরক্ষণ করা যায়নি।\n\n" +
                error.message
            );


        } finally {

            saveBtn.disabled = false;

            saveBtn.textContent =
                "💾 সংরক্ষণ করুন";

        }

    }
);


// =========================================
// Start Edit
// =========================================

function startEdit(
    id,
    journalist
) {

    editingId =
        id;


    formTitle.textContent =
        "সাংবাদিকের তথ্য সম্পাদনা করুন";


    nameInput.value =
        journalist.name || "";


    imageInput.value =
        journalist.image || "";


    mediaInput.value =
        journalist.media || "";


    designationInput.value =
        journalist.designation || "";


    areaInput.value =
        journalist.area || "";


    phoneInput.value =
        journalist.phone || "";


    facebookInput.value =
        journalist.facebook || "";


    descriptionInput.value =
        journalist.description || "";


    cancelBtn.style.display =
        "block";


    saveBtn.textContent =
        "💾 তথ্য আপডেট করুন";


    updateImagePreview();


    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


// =========================================
// Cancel Edit
// =========================================

cancelBtn.addEventListener(
    "click",
    () => {

        resetForm();

    }
);


// =========================================
// Reset Form
// =========================================

function resetForm() {

    editingId =
        null;


    form.reset();


    formTitle.textContent =
        "নতুন সাংবাদিক যোগ করুন";


    cancelBtn.style.display =
        "none";


    saveBtn.textContent =
        "💾 সংরক্ষণ করুন";


    resetImagePreview();

}


// =========================================
// Delete Journalist
// =========================================

async function deleteJournalist(
    id,
    name
) {

    const confirmed =
        confirm(
            `"${name || "এই সাংবাদিক"}" এর তথ্য মুছে ফেলতে চান?`
        );


    if (!confirmed) {

        return;

    }


    try {

        await deleteDoc(
            doc(
                db,
                "journalists",
                id
            )
        );


        alert(
            "সাংবাদিকের তথ্য মুছে ফেলা হয়েছে।"
        );


        if (editingId === id) {

            resetForm();

        }


        await loadJournalists();


    } catch (error) {

        console.error(
            "Delete Journalist Error:",
            error
        );


        alert(
            "তথ্য মুছে ফেলা যায়নি.\n\n" +
            error.message
        );

    }

}


// =========================================
// Image Preview
// =========================================

imageInput.addEventListener(
    "input",
    updateImagePreview
);


function updateImagePreview() {

    const path =
        imageInput.value.trim();


    if (!path) {

        resetImagePreview();

        return;

    }


    imagePreview.innerHTML = `

        <img
            src="${escapeAttribute(path)}"
            alt="ছবির Preview"
        >

    `;


    const previewImage =
        imagePreview.querySelector("img");


    previewImage.onerror = () => {

        resetImagePreview();

    };

}


// =========================================
// Reset Image Preview
// =========================================

function resetImagePreview() {

    imagePreview.innerHTML = `

        <div class="preview-placeholder">

            🖼️

            <span>
                ছবির Preview
            </span>

        </div>

    `;

}


// =========================================
// Empty
// =========================================

function showEmpty() {

    list.innerHTML = `

        <div class="admin-journalists-empty">

            <div class="admin-journalists-empty-icon">
                📰
            </div>

            <h3>
                এখনো কোনো সাংবাদিক যোগ করা হয়নি
            </h3>

            <p>
                উপরের ফর্ম ব্যবহার করে
                প্রথম সাংবাদিক যোগ করুন।
            </p>

        </div>

    `;

}


// =========================================
// Escape Attribute
// =========================================

function escapeAttribute(value) {

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

}


// =========================================
// Start
// =========================================

loadJournalists();