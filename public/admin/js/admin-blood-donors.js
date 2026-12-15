import { db } from "./firebase.js";

import {
  collection,
  getDocs,
  deleteDoc,
  doc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


const donorList = document.getElementById("donorList");
const searchInput = document.getElementById("searchInput");

let donors = [];


// Load Donors

async function loadDonors() {

  donorList.innerHTML = `
  <div class="empty-box">
      ⏳ তথ্য লোড হচ্ছে...
  </div>
  `;

  try {

    const snapshot = await getDocs(
      collection(db, "blood_donors")
    );

    donors = [];

    snapshot.forEach((item) => {

      donors.push({

        id: item.id,

        ...item.data()

      });

    });

    showDonors(donors);

  } catch (error) {

    console.error(error);

    donorList.innerHTML = `
    <div class="empty-box">
        ❌ তথ্য লোড করা যায়নি
    </div>
    `;

  }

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


// Show List

function showDonors(list) {

  donorList.innerHTML = "";

  if (list.length === 0) {

    donorList.innerHTML = `
    <div class="empty-box">
        😔 কোনো রক্তদাতা পাওয়া যায়নি
    </div>
    `;

    return;

  }


  list.forEach(donor => {

    const imagePath = donor.image
      ? `../images/blood-donors/${donor.image}`
      : "../images/avatar.png";


    donorList.innerHTML += `

<div class="donor-card">


  <div class="donor-profile">

    <img
      src="${imagePath}"
      class="donor-image"
      alt="${donor.name || "রক্তদাতা"}"
      onerror="this.src='../images/avatar.png'">

  </div>


  <div class="donor-info">


    <div class="donor-heading">

      <div class="donor-name">
        ${donor.name || "নাম উল্লেখ নেই"}
      </div>

      <span class="donor-badge">
        ❤️ রক্তদাতা
      </span>

    </div>


    <div class="blood-badge">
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

        <span class="info-icon">📞</span>

        <div>

          <small>ফোন</small>

          <strong>
            ${donor.phone || "নম্বর নেই"}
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


  </div>


  <div class="card-actions">

    <a
      href="edit-blood-donor.html?id=${donor.id}"
      class="edit-btn">

      ✏️ Edit

    </a>


    <button
      class="delete-btn"
      onclick="deleteDonor('${donor.id}')">

      🗑 Delete

    </button>

  </div>


</div>

`;

  });

}


// Search

searchInput.addEventListener("input", () => {

  const keyword =
    searchInput.value.trim().toLowerCase();


  const filtered = donors.filter(donor => {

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


  showDonors(filtered);

});


// Delete

window.deleteDonor = async (id) => {

  const ok = confirm(
    "আপনি কি এই রক্তদাতাকে স্থায়ীভাবে Delete করতে চান?"
  );

  if (!ok) return;


  try {

    await deleteDoc(
      doc(db, "blood_donors", id)
    );


    alert(
      "✅ রক্তদাতা সফলভাবে Delete হয়েছে"
    );


    loadDonors();


  } catch (error) {

    console.error(error);

    alert(
      "❌ Delete ব্যর্থ হয়েছে\n\n" +
      error.message
    );

  }

};


loadDonors();