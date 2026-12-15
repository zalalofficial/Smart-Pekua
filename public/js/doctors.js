import { db } from "./firebase.js";

import {
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const doctorList = document.getElementById("doctorList");
const searchInput = document.getElementById("doctorSearch");

let doctors = [];


// ===============================
// Load Doctors
// ===============================

async function loadDoctors() {

    doctorList.innerHTML = `
        <div class="empty-box">
            <h2>⏳</h2>
            <p>ডাক্তার লোড হচ্ছে...</p>
        </div>
    `;

    try {

        const snapshot =
            await getDocs(collection(db, "doctors"));

        doctors = [];

        snapshot.forEach(doc => {

            doctors.push({
                id: doc.id,
                ...doc.data()
            });

        });

        renderDoctors(doctors);

    } catch (e) {

        console.error(e);

        doctorList.innerHTML = `
            <div class="empty-box">
                <h2>❌</h2>
                <p>ডেটা লোড করা যায়নি</p>
            </div>
        `;

    }

}


// ===============================
// Render Doctors
// ===============================

function renderDoctors(list) {

    if (list.length === 0) {

        doctorList.innerHTML = `
            <div class="empty-box">
                <h2>😔</h2>
                <p>কোনো ডাক্তার পাওয়া যায়নি</p>
            </div>
        `;

        return;
    }

    doctorList.innerHTML = "";

    list.forEach(item => {

        const fav = isFavorite(item.id);

        doctorList.innerHTML += `

        <div class="doctor-card">

            <!-- Favorite -->

            <button
                class="favorite-btn ${fav ? "active" : ""}"
                onclick='favoriteDoctor(${JSON.stringify({
                    id: item.id,
                    name: item.name || "",
                    image: item.image || "",
                    phone: item.phone || "",
                    type: "ডাক্তার",
                    map: item.map || "",
                    details: "doctor-details.html?id=" + item.id
                })})'
            >

                ${fav ? "❤️" : "🤍"}

            </button>


            <!-- Doctor Image -->

            <img
                src="images/doctors/${item.image || "avatar.png"}"
                class="doctor-image"
                alt="${item.name || "ডাক্তার"}"
                onerror="this.src='images/avatar.png'"
            >


            <!-- Doctor Info -->

            <div class="doctor-info">

                <h2 class="doctor-name">
                    ${item.name || ""}
                </h2>


                <div class="doctor-degree">
                    🎓 ${item.degree || ""}
                </div>


                <div class="doctor-specialist">
                    🩺 ${item.specialist || ""}
                </div>


                <div class="doctor-hospital">
                    🏥 ${item.hospital || ""}
                </div>


                <div class="doctor-chamber">
                    🏠 ${item.chamber || ""}
                </div>


                <div class="doctor-upazila">
                    📍 ${item.upazila || ""}
                </div>


                <div class="doctor-time">
                    🕒 ${item.time || ""}
                </div>


                <!-- Buttons -->

                <div class="doctor-buttons">

                    <a
                        href="tel:${item.phone || ""}"
                        class="call-btn"
                    >
                        📞 কল
                    </a>


                    <a
                        href="doctor-details.html?id=${item.id}"
                        class="details-btn"
                    >
                        📋 বিস্তারিত
                    </a>

                </div>

            </div>

        </div>

        `;

    });

}


// ===============================
// Favorite Doctor
// ===============================

function favoriteDoctor(doctor) {

    toggleFavorite(doctor);

    renderDoctors(doctors);

}

window.favoriteDoctor = favoriteDoctor;


// ===============================
// Doctor Search
// ===============================

if (searchInput) {

    searchInput.addEventListener("keyup", () => {

        const keyword =
            searchInput.value.trim().toLowerCase();

        const filtered = doctors.filter(item =>

            (item.name || "")
                .toLowerCase()
                .includes(keyword) ||

            (item.specialist || "")
                .toLowerCase()
                .includes(keyword) ||

            (item.degree || "")
                .toLowerCase()
                .includes(keyword) ||

            (item.hospital || "")
                .toLowerCase()
                .includes(keyword) ||

            (item.chamber || "")
                .toLowerCase()
                .includes(keyword) ||

            (item.upazila || "")
                .toLowerCase()
                .includes(keyword)

        );

        renderDoctors(filtered);

    });

}


// ===============================
// Start
// ===============================

loadDoctors();