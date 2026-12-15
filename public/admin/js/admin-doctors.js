import { db } from "./firebase.js";

import {
    collection,
    getDocs,
    deleteDoc,
    doc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const doctorList = document.getElementById("doctorList");
const searchInput = document.getElementById("searchDoctor");

let doctors = [];

async function loadDoctors() {

    doctorList.innerHTML = `
        <div class="loading">
            ⏳ ডাক্তারদের তালিকা লোড হচ্ছে...
        </div>
    `;

    try {

        const snapshot = await getDocs(collection(db, "doctors"));

        doctors = [];

        snapshot.forEach((item) => {

            doctors.push({
                id: item.id,
                ...item.data()
            });

        });

        renderDoctors(doctors);

    } catch (error) {

        console.error(error);

        doctorList.innerHTML = `
            <div class="empty">
                ❌ তথ্য লোড করা যায়নি
            </div>
        `;

    }

}

function renderDoctors(data) {

    if (data.length === 0) {

        doctorList.innerHTML = `
            <div class="empty">
                কোনো ডাক্তার পাওয়া যায়নি
            </div>
        `;

        return;

    }

    doctorList.innerHTML = "";

    data.forEach((doctor) => {

        const imagePath =
            doctor.image && doctor.image.trim() !== ""
            ? `../images/doctors/${doctor.image}`
            : `../images/doctors/avatar.png`;

        doctorList.innerHTML += `

<div class="doctor-card">

<img
src="../images/doctors/${doctor.image || 'avatar.png'}"
onerror="this.src='../images/avatar.png'"

<div class="doctor-body">

<div class="doctor-name">
${doctor.name || ""}
</div>

<div class="doctor-specialist">
${doctor.specialist || ""}
</div>

<div class="doctor-info">
🏥 ${doctor.hospital || ""}
</div>

<div class="doctor-info">
📞 ${doctor.phone || "নেই"}
</div>

<div class="card-actions">

<a
href="edit-doctor.html?id=${doctor.id}"
class="edit-btn">

✏️ Edit

</a>

<a
href="#"
class="delete-btn"
onclick="deleteDoctor('${doctor.id}')">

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

    const filtered = doctors.filter((doctor) =>

        (doctor.name || "").toLowerCase().includes(keyword) ||

        (doctor.specialist || "").toLowerCase().includes(keyword) ||

        (doctor.hospital || "").toLowerCase().includes(keyword)

    );

    renderDoctors(filtered);

});

window.deleteDoctor = async (id) => {

    const ok = confirm("এই ডাক্তারকে Delete করতে চান?");

    if (!ok) return;

    try {

        await deleteDoc(doc(db, "doctors", id));

        alert("✅ ডাক্তার Delete হয়েছে");

        loadDoctors();

    } catch (error) {

        console.error(error);

        alert("❌ Delete করা যায়নি");

    }

};

loadDoctors();