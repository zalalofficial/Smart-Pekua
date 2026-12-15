import { db } from "./firebase.js";

import {
  collection,
  getDocs
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


const donorList = document.getElementById("donorList");
const donorSearch = document.getElementById("donorSearch");
const bloodButtons = document.querySelectorAll(".blood-btn");

let donors = [];
let currentGroup = "all";


// Firestore থেকে Donor Load

async function loadDonors() {

    donorList.innerHTML = `
    <div class="donor-card">
        <div class="donor-info loading-box">
            <h2>⏳ তথ্য লোড হচ্ছে...</h2>
        </div>
    </div>
    `;

    try {

        const snapshot = await getDocs(
            collection(db, "blood_donors")
        );

        donors = [];

        snapshot.forEach((doc) => {

            donors.push({
                id: doc.id,
                ...doc.data()
            });

        });

        filterDonors();

    } catch (error) {

        console.error(error);

        donorList.innerHTML = `
        <div class="donor-card">
            <div class="donor-info loading-box">
                <h2>❌ তথ্য লোড করা যায়নি</h2>
            </div>
        </div>
        `;

    }

}


// Blood Group Color

function getBloodClass(group = "") {

    if (group.startsWith("AB")) return "blood-ab";

    if (group.startsWith("A")) return "blood-a";

    if (group.startsWith("B")) return "blood-b";

    if (group.startsWith("O")) return "blood-o";

    return "";

}


// Ready Status

function getReadyStatus(donor) {

    if (donor.ready === "হ্যাঁ") {

        return `
        <span class="ready-status ready-yes">
            🟢 রক্ত দিতে প্রস্তুত
        </span>
        `;

    }

    if (donor.ready === "না") {

        return `
        <span class="ready-status ready-no">
            🔴 বর্তমানে প্রস্তুত নন
        </span>
        `;

    }

    return `
    <span class="ready-status ready-unknown">
        ⚪ তথ্য নেই
    </span>
    `;

}


// Donor Show

function showDonors(list) {

    donorList.innerHTML = "";

    if (list.length === 0) {

        donorList.innerHTML = `

        <div class="donor-card empty-card">

            <div class="donor-info">

                <div class="empty-icon">🩸</div>

                <h2>কোনো রক্তদাতা পাওয়া যায়নি</h2>

                <p>
                    অন্য নাম, ঠিকানা অথবা রক্তের গ্রুপ দিয়ে চেষ্টা করুন।
                </p>

            </div>

        </div>

        `;

        return;

    }


    list.forEach(donor => {

        const phoneButton = donor.phone

        ? `
        <a
            href="tel:${donor.phone}"
            class="call-btn">
            📞 কল করুন
        </a>
        `

        : `
        <span class="disabled-btn">
            📵 নম্বর নেই
        </span>
        `;


        const imagePath =
            donor.image
            ? `images/blood-donors/${donor.image}`
            : "images/avatar.png";


        donorList.innerHTML += `

        <div class="donor-card">

            <div class="donor-image-wrap">

                <img
                    src="${imagePath}"
                    class="donor-image"
                    alt="${donor.name || "রক্তদাতা"}"
                    onerror="this.src='images/avatar.png'">

                <span class="donor-badge">
                    ❤️ রক্তদাতা
                </span>

            </div>


            <div class="donor-info">

                <div class="donor-title">

                    <h2 class="donor-name">
                        ${donor.name || "নাম উল্লেখ নেই"}
                    </h2>

                </div>


                <div class="blood-group ${getBloodClass(donor.blood)}">

                    🩸 ${donor.blood || "রক্তের গ্রুপ নেই"}

                </div>


                <div class="donor-details">


                    <div class="info-row">

                        <span class="info-icon">📍</span>

                        <div>
                            <small>ঠিকানা</small>
                            <strong>
                                ${donor.address || "উল্লেখ নেই"}
                            </strong>
                        </div>

                    </div>


                    <div class="info-row">

                        <span class="info-icon">🎂</span>

                        <div>
                            <small>বয়স</small>
                            <strong>
                                ${
                                    donor.age
                                    ? donor.age + " বছর"
                                    : "উল্লেখ নেই"
                                }
                            </strong>
                        </div>

                    </div>


                    <div class="info-row">

                        <span class="info-icon">📅</span>

                        <div>
                            <small>শেষ রক্তদান</small>
                            <strong>
                                ${donor.lastDonate || "উল্লেখ নেই"}
                            </strong>
                        </div>

                    </div>


                </div>


                <div class="ready-box">

                    ${getReadyStatus(donor)}

                </div>


                <div class="donor-buttons">

                    ${phoneButton}

                    <a
                        href="blood-donor-details.html?id=${donor.id}"
                        class="details-btn">
                        👁 বিস্তারিত
                    </a>

                </div>


            </div>

        </div>

        `;

    });

}


// Filter

function filterDonors() {

    const keyword =
        donorSearch.value.trim().toLowerCase();


    let filtered = donors.filter(donor => {

        const name =
            (donor.name || "").toLowerCase();

        const blood =
            (donor.blood || "").toLowerCase();

        const address =
            (donor.address || "").toLowerCase();

        const phone =
            (donor.phone || "").toLowerCase();


        return (
            name.includes(keyword) ||
            blood.includes(keyword) ||
            address.includes(keyword) ||
            phone.includes(keyword)
        );

    });


    if (currentGroup !== "all") {

        filtered = filtered.filter(
            donor => donor.blood === currentGroup
        );

    }


    showDonors(filtered);

}


// Live Search

donorSearch.addEventListener(
    "input",
    filterDonors
);


// Blood Group Filter

bloodButtons.forEach(btn => {

    btn.addEventListener("click", () => {

        bloodButtons.forEach(
            b => b.classList.remove("active")
        );

        btn.classList.add("active");

        currentGroup = btn.dataset.group;

        filterDonors();

    });

});


// Start

loadDonors();