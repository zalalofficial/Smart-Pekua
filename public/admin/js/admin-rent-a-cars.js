/* =========================================================
   SMART PEKUA
   ADMIN - RENT A CAR
   Firestore Collection: rent_a_cars
========================================================= */

import { db } from "../../js/firebase.js";

import {
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


/* =========================================================
   ELEMENTS
========================================================= */

const rentCarForm =
    document.getElementById("rentCarForm");

const saveCarBtn =
    document.getElementById("saveCarBtn");

const cancelEditBtn =
    document.getElementById("cancelEditBtn");

const adminRentCarList =
    document.getElementById("adminRentCarList");

const searchRentCars =
    document.getElementById("searchRentCars");

const carsCount =
    document.getElementById("carsCount");

const adminMessage =
    document.getElementById("adminMessage");


/* =========================================================
   INPUTS
========================================================= */

const carName =
    document.getElementById("carName");

const carType =
    document.getElementById("carType");

const carImage =
    document.getElementById("carImage");

const carModel =
    document.getElementById("carModel");

const carSeats =
    document.getElementById("carSeats");

const carLocation =
    document.getElementById("carLocation");

const driverOption =
    document.getElementById("driverOption");

const driverName =
    document.getElementById("driverName");

const carPhone =
    document.getElementById("carPhone");

const carDescription =
    document.getElementById("carDescription");

const carStatus =
    document.getElementById("carStatus");

const carMap =
    document.getElementById("carMap");


/* =========================================================
   STATE
========================================================= */

let allRentCars = [];

let editingCarId = null;


/* =========================================================
   COLLECTION
========================================================= */

const rentCarsCollection =
    collection(db, "rent_a_cars");


/* =========================================================
   LOAD CARS
========================================================= */

async function loadRentCars() {

    if (!adminRentCarList) {
        return;
    }

    adminRentCarList.innerHTML = `
        <div class="loading-box">
            <div class="loading-icon">🚗</div>
            <p>গাড়ির তথ্য লোড হচ্ছে...</p>
        </div>
    `;

    try {

        const snapshot =
            await getDocs(rentCarsCollection);

        allRentCars = [];

        snapshot.forEach((item) => {

            allRentCars.push({
                id: item.id,
                ...item.data()
            });

        });

        renderRentCars(allRentCars);

    } catch (error) {

        console.error(
            "Load Rent-A-Car Error:",
            error
        );

        showMessage(
            "⚠️ গাড়ির তথ্য লোড করা যায়নি।",
            "error"
        );

        adminRentCarList.innerHTML = `
            <div class="empty-box">
                <div class="empty-icon">⚠️</div>
                <h3>তথ্য লোড করা যায়নি</h3>
                <p>
                    Firebase সংযোগ অথবা Firestore
                    permission পরীক্ষা করুন।
                </p>
            </div>
        `;

        if (carsCount) {
            carsCount.textContent = "";
        }
    }
}


/* =========================================================
   RENDER CARS
========================================================= */

function renderRentCars(cars) {

    if (!adminRentCarList) {
        return;
    }

    adminRentCarList.innerHTML = "";

    if (!cars || cars.length === 0) {

        adminRentCarList.innerHTML = `
            <div class="empty-box">
                <div class="empty-icon">🚗</div>
                <h3>কোনো গাড়ি পাওয়া যায়নি</h3>
                <p>
                    এখনো কোনো রেন্ট-এ কারের তথ্য
                    যোগ করা হয়নি।
                </p>
            </div>
        `;

        if (carsCount) {
            carsCount.textContent =
                "০টি গাড়ি";
        }

        return;
    }


    if (carsCount) {

        carsCount.textContent =
            `${cars.length}টি গাড়ির তথ্য`;
    }


    cars.forEach((car) => {

        const item =
            document.createElement("article");

        item.className =
            "admin-rent-car-item";


        const name =
            car.name ||
            "গাড়ির নাম নেই";


        const type =
            car.type ||
            "ধরন উল্লেখ নেই";


        const image =
            car.image ||
            "../../images/avatar.png";


        const model =
            car.model ||
            car.year ||
            "";


        const seats =
            car.seats ||
            "";


        const location =
            car.location ||
            "";


        const driverOptionValue =
            car.driverOption ||
            car.driver ||
            "";


        const driverNameValue =
            car.driverName ||
            "";


        const phone =
            car.phone ||
            "";


        const status =
            car.status ||
            "Available";


        const description =
            car.description ||
            "";


        const statusIsRented =
            isRentedStatus(status);


        const statusText =
            statusIsRented
                ? "🔴 Rented"
                : "🟢 Available";


        const statusClass =
            statusIsRented
                ? "rented"
                : "available";


        const modelHTML =
            model
                ? `
                    <div class="admin-car-meta-item">
                        📅 ${escapeHtml(model)}
                    </div>
                `
                : "";


        const seatsHTML =
            seats
                ? `
                    <div class="admin-car-meta-item">
                        👥 ${escapeHtml(seats)} আসন
                    </div>
                `
                : "";


        const locationHTML =
            location
                ? `
                    <div class="admin-car-meta-item">
                        📍 ${escapeHtml(location)}
                    </div>
                `
                : "";


        const driverHTML =
            driverOptionValue
                ? `
                    <div class="admin-car-meta-item">
                        👨‍✈️ ${escapeHtml(driverOptionValue)}
                    </div>
                `
                : "";


        const driverNameHTML =
            driverNameValue
                ? `
                    <div class="admin-car-meta-item">
                        👤 ${escapeHtml(driverNameValue)}
                    </div>
                `
                : "";


        const descriptionHTML =
            description
                ? `
                    <p class="admin-car-description">
                        ${escapeHtml(
                            description
                        )}
                    </p>
                `
                : "";


        item.innerHTML = `

            <div class="admin-car-main">

                <div class="admin-car-image-box">

                    <img
                        src="${escapeHtml(image)}"
                        alt="${escapeHtml(name)}"
                        class="admin-car-image"
                        loading="lazy"
                        onerror="
                            this.src='../../images/avatar.png';
                        "
                    >

                    <span
                        class="
                            admin-car-status
                            ${statusClass}
                        "
                    >
                        ${statusText}
                    </span>

                </div>


                <div class="admin-car-content">

                    <h3 class="admin-car-name">
                        ${escapeHtml(name)}
                    </h3>

                    <div class="admin-car-type">
                        🚐 ${escapeHtml(type)}
                    </div>


                    <div class="admin-car-meta">

                        ${modelHTML}

                        ${seatsHTML}

                        ${locationHTML}

                        ${driverHTML}

                        ${driverNameHTML}

                        ${
                            phone
                                ? `
                                    <div
                                        class="
                                            admin-car-meta-item
                                        "
                                    >
                                        📞
                                        ${escapeHtml(phone)}
                                    </div>
                                `
                                : ""
                        }

                    </div>


                    ${descriptionHTML}

                </div>

            </div>


            <div class="admin-car-actions">

                <button
                    type="button"
                    class="admin-edit-btn"
                    data-action="edit"
                    data-id="${escapeHtml(car.id)}"
                >
                    ✏️ Edit
                </button>


                <button
                    type="button"
                    class="admin-delete-btn"
                    data-action="delete"
                    data-id="${escapeHtml(car.id)}"
                >
                    🗑️ Delete
                </button>

            </div>
        `;


        adminRentCarList.appendChild(item);

    });
}


/* =========================================================
   FORM SUBMIT
========================================================= */

if (rentCarForm) {

    rentCarForm.addEventListener(
        "submit",
        async (event) => {

            event.preventDefault();

            await saveRentCar();

        }
    );

}


/* =========================================================
   SAVE / UPDATE
========================================================= */

async function saveRentCar() {

    const data = {

        name:
            carName?.value.trim() || "",

        type:
            carType?.value.trim() || "",

        image:
            carImage?.value.trim() || "",

        model:
            carModel?.value.trim() || "",

        seats:
            carSeats?.value.trim() || "",

        location:
            carLocation?.value.trim() || "",

        driverOption:
            driverOption?.value.trim() || "",

        driverName:
            driverName?.value.trim() || "",

        phone:
            carPhone?.value.trim() || "",

        description:
            carDescription?.value.trim() || "",

        status:
            carStatus?.value.trim() || "Available",

        map:
            carMap?.value.trim() || ""

    };


    if (!data.name) {

        showMessage(
            "⚠️ গাড়ির নাম দিন।",
            "error"
        );

        carName?.focus();

        return;
    }


    if (!data.type) {

        showMessage(
            "⚠️ গাড়ির ধরন নির্বাচন করুন।",
            "error"
        );

        carType?.focus();

        return;
    }


    if (!data.phone) {

        showMessage(
            "⚠️ যোগাযোগ নম্বর দিন।",
            "error"
        );

        carPhone?.focus();

        return;
    }


    try {

        setSaveButtonLoading(true);


        /* ================================================
           UPDATE
        ================================================= */

        if (editingCarId) {

            const carRef =
                doc(
                    db,
                    "rent_a_cars",
                    editingCarId
                );


            await updateDoc(
                carRef,
                data
            );


            showMessage(
                "✅ গাড়ির তথ্য সফলভাবে আপডেট হয়েছে।",
                "success"
            );

        }


        /* ================================================
           ADD
        ================================================= */

        else {

            await addDoc(
                rentCarsCollection,
                data
            );


            showMessage(
                "✅ নতুন গাড়ির তথ্য সফলভাবে সংরক্ষণ হয়েছে।",
                "success"
            );

        }


        resetForm();

        await loadRentCars();


    } catch (error) {

        console.error(
            "Save Rent-A-Car Error:",
            error
        );

        showMessage(
            "❌ গাড়ির তথ্য সংরক্ষণ করা যায়নি।",
            "error"
        );

    } finally {

        setSaveButtonLoading(false);

    }
}


/* =========================================================
   EDIT
========================================================= */

function editRentCar(id) {

    const car =
        allRentCars.find(
            (item) => item.id === id
        );


    if (!car) {

        showMessage(
            "❌ গাড়ির তথ্য পাওয়া যায়নি।",
            "error"
        );

        return;
    }


    editingCarId = id;


    if (carName) {
        carName.value =
            car.name || "";
    }


    if (carType) {
        carType.value =
            car.type || "";
    }


    if (carImage) {
        carImage.value =
            car.image || "";
    }


    if (carModel) {
        carModel.value =
            car.model ||
            car.year ||
            "";
    }


    if (carSeats) {
        carSeats.value =
            car.seats || "";
    }


    if (carLocation) {
        carLocation.value =
            car.location || "";
    }


    if (driverOption) {
        driverOption.value =
            car.driverOption ||
            car.driver ||
            "";
    }


    if (driverName) {
        driverName.value =
            car.driverName || "";
    }


    if (carPhone) {
        carPhone.value =
            car.phone || "";
    }


    if (carDescription) {
        carDescription.value =
            car.description || "";
    }


    if (carStatus) {
        carStatus.value =
            car.status ||
            "Available";
    }


    if (carMap) {
        carMap.value =
            car.map || "";
    }


    if (saveCarBtn) {

        saveCarBtn.innerHTML =
            "💾 পরিবর্তন সংরক্ষণ করুন";
    }


    if (cancelEditBtn) {

        cancelEditBtn.style.display =
            "block";
    }


    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });


    showMessage(
        "✏️ Edit mode চালু হয়েছে।",
        "success"
    );
}


/* =========================================================
   DELETE
========================================================= */

async function deleteRentCar(id) {

    const car =
        allRentCars.find(
            (item) => item.id === id
        );


    if (!car) {

        showMessage(
            "❌ গাড়ির তথ্য পাওয়া যায়নি।",
            "error"
        );

        return;
    }


    const carNameText =
        car.name ||
        "এই গাড়ি";


    const confirmed =
        confirm(
            `আপনি কি "${carNameText}"-এর তথ্য মুছে ফেলতে চান?\n\nএই কাজটি পরে Undo করা যাবে না।`
        );


    if (!confirmed) {
        return;
    }


    try {

        const carRef =
            doc(
                db,
                "rent_a_cars",
                id
            );


        await deleteDoc(carRef);


        if (editingCarId === id) {
            resetForm();
        }


        showMessage(
            "🗑️ গাড়ির তথ্য সফলভাবে মুছে ফেলা হয়েছে।",
            "success"
        );


        await loadRentCars();


    } catch (error) {

        console.error(
            "Delete Rent-A-Car Error:",
            error
        );

        showMessage(
            "❌ গাড়ির তথ্য মুছে ফেলা যায়নি।",
            "error"
        );
    }
}


/* =========================================================
   BUTTON EVENTS
========================================================= */

if (adminRentCarList) {

    adminRentCarList.addEventListener(
        "click",
        (event) => {

            const button =
                event.target.closest(
                    "button[data-action]"
                );


            if (!button) {
                return;
            }


            const action =
                button.dataset.action;


            const id =
                button.dataset.id;


            if (!id) {
                return;
            }


            if (action === "edit") {

                editRentCar(id);

            }


            if (action === "delete") {

                deleteRentCar(id);

            }

        }
    );

}


/* =========================================================
   CANCEL EDIT
========================================================= */

if (cancelEditBtn) {

    cancelEditBtn.addEventListener(
        "click",
        () => {

            resetForm();

            showMessage(
                "✕ Edit বাতিল করা হয়েছে।",
                "success"
            );

        }
    );

}


/* =========================================================
   SEARCH
========================================================= */

if (searchRentCars) {

    searchRentCars.addEventListener(
        "input",
        () => {

            const keyword =
                searchRentCars.value
                    .trim()
                    .toLowerCase();


            if (!keyword) {

                renderRentCars(
                    allRentCars
                );

                return;
            }


            const filtered =
                allRentCars.filter(
                    (car) => {

                        const searchableText = [

                            car.name,

                            car.type,

                            car.model,

                            car.year,

                            car.location,

                            car.driverOption,

                            car.driver,

                            car.driverName,

                            car.phone,

                            car.description,

                            car.status

                        ]
                        .filter(Boolean)
                        .join(" ")
                        .toLowerCase();


                        return searchableText
                            .includes(keyword);
                    }
                );


            renderRentCars(
                filtered
            );

        }
    );

}


/* =========================================================
   RESET FORM
========================================================= */

function resetForm() {

    editingCarId = null;


    if (rentCarForm) {
        rentCarForm.reset();
    }


    if (carStatus) {

        carStatus.value =
            "Available";
    }


    if (saveCarBtn) {

        saveCarBtn.innerHTML =
            "💾 গাড়ির তথ্য সংরক্ষণ করুন";
    }


    if (cancelEditBtn) {

        cancelEditBtn.style.display =
            "none";
    }
}


/* =========================================================
   SAVE BUTTON LOADING
========================================================= */

function setSaveButtonLoading(isLoading) {

    if (!saveCarBtn) {
        return;
    }


    saveCarBtn.disabled =
        isLoading;


    if (isLoading) {

        saveCarBtn.innerHTML =
            "⏳ সংরক্ষণ হচ্ছে...";

    } else if (editingCarId) {

        saveCarBtn.innerHTML =
            "💾 পরিবর্তন সংরক্ষণ করুন";

    } else {

        saveCarBtn.innerHTML =
            "💾 গাড়ির তথ্য সংরক্ষণ করুন";
    }
}


/* =========================================================
   STATUS CHECK
========================================================= */

function isRentedStatus(status) {

    const value =
        String(status || "")
            .trim()
            .toLowerCase();


    return (
        value === "rented" ||
        value.includes("ভাড়া") ||
        value.includes("rেন্ট")
    );
}


/* =========================================================
   MESSAGE
========================================================= */

let messageTimer = null;


function showMessage(
    message,
    type = "success"
) {

    if (!adminMessage) {
        return;
    }


    clearTimeout(
        messageTimer
    );


    adminMessage.textContent =
        message;


    adminMessage.className =
        `admin-message ${type}`;


    adminMessage.style.display =
        "block";


    messageTimer =
        setTimeout(
            () => {

                adminMessage.style.display =
                    "none";

            },
            3000
        );
}


/* =========================================================
   ESCAPE HTML
========================================================= */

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


/* =========================================================
   INITIAL LOAD
========================================================= */

loadRentCars();