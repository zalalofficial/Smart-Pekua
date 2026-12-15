// =========================================
// SMART PEKUA
// Admin - Regional Singers
// =========================================

import { db } from "../../js/firebase.js";

import {
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


// =========================================
// Collection
// =========================================

const singersCollection = collection(
    db,
    "regional_singers"
);


// =========================================
// Elements
// =========================================

const form =
    document.getElementById("regionalSingerForm");

const formTitle =
    document.getElementById("formTitle");

const nameInput =
    document.getElementById("singerName");

const imageInput =
    document.getElementById("singerImage");

const areaInput =
    document.getElementById("singerArea");

const descriptionInput =
    document.getElementById("singerDescription");

const youtubeInput =
    document.getElementById("singerYoutube");

const facebookInput =
    document.getElementById("singerFacebook");

const saveBtn =
    document.getElementById("saveSingerBtn");

const cancelBtn =
    document.getElementById("cancelEditBtn");

const list =
    document.getElementById("adminRegionalSingersList");

const count =
    document.getElementById("singerCount");

const imagePreview =
    document.getElementById("singerImagePreview");


// =========================================
// Edit State
// =========================================

let editingId = null;


// =========================================
// Image Path
// =========================================

function getImagePath(path) {

    if (!path) return "";

    path = String(path).trim();

    /*
       Firestore-এ আমরা রাখব:

       images/singers/singer1.jpg

       Admin folder থেকে image দেখাতে হবে:

       ../images/singers/singer1.jpg
    */

    if (
        path.startsWith("http://") ||
        path.startsWith("https://") ||
        path.startsWith("data:")
    ) {
        return path;
    }

    if (path.startsWith("../")) {
        return path;
    }

    return "../" + path.replace(/^\/+/, "");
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


// =========================================
// Image Preview
// =========================================

function updateImagePreview() {

    const path =
        imageInput.value.trim();


    if (!path) {

        imagePreview.innerHTML = `
            <div class="preview-placeholder">
                🖼️
                <span>
                    ছবির Preview
                </span>
            </div>
        `;

        return;
    }


    const imageUrl =
        getImagePath(path);


    imagePreview.innerHTML = `

        <img
            src="${escapeHtml(imageUrl)}"
            alt="ছবির Preview"
            onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
        >

        <div
            class="preview-placeholder"
            style="display:none;"
        >
            ⚠️
            <span>
                ছবি পাওয়া যায়নি
            </span>
        </div>

    `;
}


imageInput.addEventListener(
    "input",
    updateImagePreview
);


// =========================================
// Load Singers
// =========================================

async function loadSingers() {

    list.innerHTML = `
        <div class="admin-loading">
            <div>⏳</div>
            তথ্য লোড হচ্ছে...
        </div>
    `;


    try {

        const snapshot =
            await getDocs(singersCollection);


        list.innerHTML = "";


        count.textContent =
            `${snapshot.size} জন`;


        if (snapshot.empty) {

            list.innerHTML = `
                <div class="admin-empty">

                    <div class="admin-empty-icon">
                        🎤
                    </div>

                    <h3>
                        কোনো শিল্পী নেই
                    </h3>

                    <p>
                        উপরের ফর্ম ব্যবহার করে
                        নতুন শিল্পী যোগ করুন।
                    </p>

                </div>
            `;

            return;
        }


        snapshot.forEach((item) => {

            const singer =
                item.data();


            const image =
                singer.image || "";


            const imageUrl =
                image
                    ? getImagePath(image)
                    : "";


            const imageHtml =
                imageUrl
                    ? `
                        <img
                            src="${escapeHtml(imageUrl)}"
                            alt="${escapeHtml(
                                singer.name || "শিল্পী"
                            )}"
                            onerror="
                                this.style.display='none';
                                this.parentElement.innerHTML='🎤';
                            "
                        >
                    `
                    : `🎤`;


            const itemElement =
                document.createElement("div");


            itemElement.className =
                "admin-singer-item";


            itemElement.innerHTML = `

                <div class="admin-singer-image">

                    ${imageHtml}

                </div>


                <div class="admin-singer-info">

                    <h3>
                        ${escapeHtml(
                            singer.name || "নাম নেই"
                        )}
                    </h3>

                    <p>
                        ${
                            singer.area
                                ? escapeHtml(singer.area)
                                : "এলাকা উল্লেখ নেই"
                        }
                    </p>

                </div>


                <div class="admin-singer-actions">

                    <button
                        type="button"
                        class="admin-edit-btn"
                        data-id="${item.id}"
                    >
                        ✏️ Edit
                    </button>


                    <button
                        type="button"
                        class="admin-delete-btn"
                        data-id="${item.id}"
                    >
                        🗑️ Delete
                    </button>

                </div>

            `;


            // Edit

            itemElement
                .querySelector(".admin-edit-btn")
                .addEventListener(
                    "click",
                    () => startEdit(
                        item.id,
                        singer
                    )
                );


            // Delete

            itemElement
                .querySelector(".admin-delete-btn")
                .addEventListener(
                    "click",
                    () => deleteSinger(
                        item.id,
                        singer.name
                    )
                );


            list.appendChild(
                itemElement
            );

        });


    } catch (error) {

        console.error(
            "Regional Singers Admin Error:",
            error
        );


        list.innerHTML = `
            <div class="admin-error">
                ⚠️ তথ্য লোড করা যায়নি
                <br>
                ${escapeHtml(error.message)}
            </div>
        `;

    }

}


// =========================================
// Add / Update
// =========================================

form.addEventListener(
    "submit",
    async (event) => {

        event.preventDefault();


        const name =
            nameInput.value.trim();

        const image =
            imageInput.value.trim();

        const area =
            areaInput.value.trim();

        const description =
            descriptionInput.value.trim();

        const youtube =
            youtubeInput.value.trim();

        const facebook =
            facebookInput.value.trim();


        if (!name) {

            alert(
                "শিল্পীর নাম লিখুন।"
            );

            nameInput.focus();

            return;
        }


        const singerData = {

            name,

            image,

            area,

            description,

            youtube,

            facebook,

            updatedAt:
                new Date().toISOString()

        };


        try {

            saveBtn.disabled = true;

            saveBtn.textContent =
                editingId
                    ? "⏳ আপডেট হচ্ছে..."
                    : "⏳ সংরক্ষণ হচ্ছে...";


            // Update

            if (editingId) {

                const singerRef =
                    doc(
                        db,
                        "regional_singers",
                        editingId
                    );


                await updateDoc(
                    singerRef,
                    singerData
                );


                alert(
                    "শিল্পীর তথ্য আপডেট হয়েছে।"
                );

            }


            // Add

            else {

                singerData.createdAt =
                    new Date().toISOString();


                await addDoc(
                    singersCollection,
                    singerData
                );


                alert(
                    "নতুন শিল্পী সফলভাবে যোগ হয়েছে।"
                );

            }


            resetForm();

            await loadSingers();


        } catch (error) {

            console.error(
                "Save Singer Error:",
                error
            );


            alert(
                "তথ্য সংরক্ষণ করা যায়নি:\n" +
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

function startEdit(id, singer) {

    editingId = id;


    formTitle.textContent =
        "শিল্পীর তথ্য সম্পাদনা করুন";


    nameInput.value =
        singer.name || "";

    imageInput.value =
        singer.image || "";

    areaInput.value =
        singer.area || "";

    descriptionInput.value =
        singer.description || "";

    youtubeInput.value =
        singer.youtube || "";

    facebookInput.value =
        singer.facebook || "";


    saveBtn.textContent =
        "💾 পরিবর্তন সংরক্ষণ করুন";


    cancelBtn.style.display =
        "inline-flex";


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

    editingId = null;


    form.reset();


    formTitle.textContent =
        "নতুন শিল্পী যোগ করুন";


    saveBtn.textContent =
        "💾 সংরক্ষণ করুন";


    cancelBtn.style.display =
        "none";


    updateImagePreview();

}


// =========================================
// Delete Singer
// =========================================

async function deleteSinger(
    id,
    name
) {

    const confirmed =
        confirm(
            `"${name || "এই শিল্পী"}" এর তথ্য মুছে ফেলতে চান?`
        );


    if (!confirmed) {
        return;
    }


    try {

        const singerRef =
            doc(
                db,
                "regional_singers",
                id
            );


        await deleteDoc(
            singerRef
        );


        alert(
            "শিল্পীর তথ্য মুছে ফেলা হয়েছে।"
        );


        if (editingId === id) {
            resetForm();
        }


        await loadSingers();


    } catch (error) {

        console.error(
            "Delete Singer Error:",
            error
        );


        alert(
            "তথ্য মুছে ফেলা যায়নি:\n" +
            error.message
        );

    }

}


// =========================================
// Initial Load
// =========================================

loadSingers();