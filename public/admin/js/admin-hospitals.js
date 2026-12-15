import { db } from "./firebase.js";

import {
    collection,
    getDocs,
    deleteDoc,
    doc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const hospitalList = document.getElementById("hospitalList");
const searchInput = document.getElementById("searchHospital");

let hospitals = [];

async function loadHospitals() {

    hospitalList.innerHTML = `
        <div class="loading">
            ⏳ হাসপাতালের তালিকা লোড হচ্ছে...
        </div>
    `;

    try {

        const snapshot = await getDocs(collection(db, "hospitals"));

        hospitals = [];

        snapshot.forEach((item) => {

            hospitals.push({
                id: item.id,
                ...item.data()
            });

        });

        renderHospitals(hospitals);

    } catch (error) {

        console.error(error);

        hospitalList.innerHTML = `
            <div class="empty">
                ❌ তথ্য লোড করা যায়নি
            </div>
        `;

    }

}

function renderHospitals(data) {

    if (data.length === 0) {

        hospitalList.innerHTML = `
            <div class="empty">
                কোনো হাসপাতাল পাওয়া যায়নি
            </div>
        `;

        return;

    }

    hospitalList.innerHTML = "";

    data.forEach((hospital) => {

        hospitalList.innerHTML += `

<div class="hospital-card">

<img src="../images/hospitals/${hospital.image && hospital.image.trim() ? hospital.image : "hospital-default.jpg"}"
class="hospital-image"
onerror="this.src='../images/hospital-default.jpg'">

<div class="hospital-body">

<div class="hospital-name">

${hospital.name}

</div>

<div class="hospital-info">

📍 ${hospital.union || ""}

</div>

<div class="hospital-info">

📞 ${hospital.phone || "নেই"}

</div>

<div class="card-actions">

<a
href="edit-hospital.html?id=${hospital.id}"
class="edit-btn">

✏️ Edit

</a>

<a
href="#"
class="delete-btn"
onclick="deleteHospital('${hospital.id}')">

🗑 Delete

</a>

</div>

</div>

</div>

`;

    });

}

searchInput.addEventListener("keyup", () => {

    const keyword = searchInput.value.toLowerCase();

    const filtered = hospitals.filter((hospital) =>

        (hospital.name || "").toLowerCase().includes(keyword)

    );

    renderHospitals(filtered);

});

window.deleteHospital = async (id) => {

    const ok = confirm("এই হাসপাতালটি Delete করতে চান?");

    if (!ok) return;

    try {

        await deleteDoc(doc(db, "hospitals", id));

        alert("✅ হাসপাতাল Delete হয়েছে");

        loadHospitals();

    } catch (error) {

        console.error(error);

        alert("❌ Delete ব্যর্থ হয়েছে");

    }

};

loadHospitals();