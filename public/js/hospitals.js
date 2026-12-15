import { db } from "./firebase.js";

import {
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


const hospitalList =
    document.getElementById("hospitalList");

const hospitalSearch =
    document.getElementById("hospitalSearch");


let hospitals = [];


// ==========================
// Load Hospitals
// ==========================

async function loadHospitals() {

    hospitals = [];

    hospitalList.innerHTML = `
        <div class="hospital-loading">

            <div class="loading-icon">🏥</div>

            <div class="loading-spinner"></div>

            <p>হাসপাতালের তথ্য লোড হচ্ছে...</p>

        </div>
    `;


    try {

        const snapshot =
            await getDocs(
                collection(db, "hospitals")
            );


        snapshot.forEach((doc) => {

            hospitals.push({

                id: doc.id,

                ...doc.data()

            });

        });


        console.log(
            "Hospitals loaded:",
            hospitals
        );


        showHospitals(hospitals);


    } catch (e) {

        console.error(
            "Hospital loading error:",
            e
        );


        hospitalList.innerHTML = `

            <div class="hospital-empty">

                <div class="empty-icon">
                    ⚠️
                </div>

                <h2>
                    তথ্য লোড করা যায়নি
                </h2>

                <p>
                    হাসপাতালের তথ্য আনতে সমস্যা হয়েছে।
                    আবার চেষ্টা করুন।
                </p>

            </div>

        `;

    }

}


// ==========================
// Show Hospitals
// ==========================

function showHospitals(list) {

    hospitalList.innerHTML = "";


    // Empty
    if (!list || list.length === 0) {

        hospitalList.innerHTML = `

            <div class="hospital-empty">

                <div class="empty-icon">
                    😔
                </div>

                <h2>
                    কোনো হাসপাতাল পাওয়া যায়নি
                </h2>

                <p>
                    অন্য কোনো নাম বা ঠিকানা দিয়ে
                    আবার খুঁজে দেখুন।
                </p>

            </div>

        `;

        return;

    }


    list.forEach((hospital) => {


        const id =
            hospital.id || "";


        const name =
            hospital.name || "হাসপাতালের নাম নেই";


        const image =
            hospital.image ||
            "images/avatar.png";


        const phone =
            hospital.phone || "";


        const map =
            hospital.map || "#";


        const type =
            hospital.type ||
            "হাসপাতাল";


        const address =
            hospital.address ||
            "ঠিকানা দেওয়া হয়নি";


        const time =
            hospital.time ||
            "সময় উল্লেখ নেই";


        const details =
            "hospital-details.html?id=" +
            encodeURIComponent(id);


        const favorite =
            isFavorite(id);


        hospitalList.innerHTML += `

            <div class="hospital-card">


                <!-- Favorite -->

                <button

                    class="favorite-btn ${
                        favorite ? "active" : ""
                    }"

                    onclick='favoriteHospital(${JSON.stringify({

                        id: id,

                        name: name,

                        image: image,

                        phone: phone,

                        map: map,

                        type: type,

                        details: details

                    })})'

                >

                    ${favorite ? "❤️" : "🤍"}

                </button>


                <!-- Image -->

                <img

                    src="${image}"

                    class="hospital-image"

                    alt="${name}"

                    onerror="
                        this.onerror=null;
                        this.src='images/avatar.png';
                    "

                >


                <!-- Information -->

                <div class="hospital-info">


                    <h2 class="hospital-name">

                        ${name}

                    </h2>


                    <div class="hospital-type">

                        🏥 ${type}

                    </div>


                    <div class="hospital-address">

                        📍 ${address}

                    </div>


                    <div class="hospital-time">

                        🕒 ${time}

                    </div>


                    <!-- Buttons -->

                    <div class="hospital-buttons">


                        <a

                            href="tel:${phone}"

                            class="call-btn"

                        >

                            📞 কল

                        </a>


                        <a

                            href="${map}"

                            target="_blank"

                            rel="noopener"

                            class="map-btn"

                        >

                            🗺️ ম্যাপ

                        </a>


                        <a

                            href="${details}"

                            class="details-btn"

                        >

                            বিস্তারিত

                        </a>


                    </div>


                </div>


            </div>

        `;

    });

}


// ==========================
// Hospital Search
// ==========================

if (hospitalSearch) {

    hospitalSearch.addEventListener(
        "keyup",
        function () {

            const keyword =
                this.value
                    .trim()
                    .toLowerCase();


            const filtered =
                hospitals.filter(
                    (hospital) => {


                        const name =
                            (
                                hospital.name ||
                                ""
                            )
                            .toLowerCase();


                        const address =
                            (
                                hospital.address ||
                                ""
                            )
                            .toLowerCase();


                        return (
                            name.includes(keyword) ||
                            address.includes(keyword)
                        );

                    }
                );


            showHospitals(filtered);

        }
    );

}


// ==========================
// Favorite
// ==========================

function favoriteHospital(hospital) {

    toggleFavorite(hospital);

    showHospitals(hospitals);

}


window.favoriteHospital =
    favoriteHospital;


// ==========================
// Start
// ==========================

loadHospitals();