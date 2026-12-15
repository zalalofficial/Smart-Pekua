import { db } from "./firebase.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const doctorDetails = document.getElementById("doctorDetails");

const params = new URLSearchParams(window.location.search);
const doctorId = params.get("id");

async function loadDoctor() {

    try {

        const docRef = doc(db, "doctors", doctorId);
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists()) {

            doctorDetails.innerHTML = `
            <div class="loading-box">
                ❌ ডাক্তারের তথ্য পাওয়া যায়নি।
            </div>`;
            return;

        }

        const doctor = docSnap.data();

        doctorDetails.innerHTML = `

<div class="doctor-details-card">

<img
src="images/doctors/${doctor.image || 'avatar.png'}"
class="doctor-cover"
style="
width:100% !important;
height:180px !important;
max-height:180px !important;
object-fit:contain !important;
object-position:center !important;
display:block !important;
background:#f5f5f5 !important;
"
onerror="this.onerror=null;this.src='images/avatar.png';">

<div class="doctor-profile">

<img
src="images/doctors/${doctor.image || 'avatar.png'}"
class="doctor-avatar"
style="
width:95px !important;
height:95px !important;
max-width:95px !important;
max-height:95px !important;
border-radius:50% !important;
object-fit:cover !important;
display:block !important;
"
onerror="this.onerror=null;this.src='images/avatar.png';">

</div>

<h2 class="doctor-name">
${doctor.name || ""}
</h2>

<div class="doctor-badge">
🩺 ${doctor.specialist || ""}
</div>

<div class="info-box">

<div class="info-item">

<div class="info-icon">🎓</div>

<div class="info-content">

<div class="info-title">ডিগ্রি</div>

<div class="info-text">
${doctor.degree || "-"}
</div>

</div>

</div>

<div class="info-item">

<div class="info-icon">🏥</div>

<div class="info-content">

<div class="info-title">হাসপাতাল</div>

<div class="info-text">
${doctor.hospital || "-"}
</div>

</div>

</div>

<div class="info-item">

<div class="info-icon">📍</div>

<div class="info-content">

<div class="info-title">চেম্বার</div>

<div class="info-text">
${doctor.chamber || "-"}
</div>

</div>

</div>

<div class="info-item">

<div class="info-icon">🕒</div>

<div class="info-content">

<div class="info-title">চেম্বারে বসার সময়</div>

<div class="info-text">
${doctor.time || "-"}
</div>

</div>

</div>

<div class="info-item">

<div class="info-icon">📞</div>

<div class="info-content">

<div class="info-title">মোবাইল</div>

<div class="info-text">
${doctor.phone || "-"}
</div>

</div>

</div>

<div class="info-item">

<div class="info-icon">📝</div>

<div class="info-content">

<div class="info-title">বিস্তারিত</div>

<div class="info-text">
${doctor.description || "-"}
</div>

</div>

</div>

</div>

<div class="button-group">

<a href="tel:${doctor.phone || ""}" class="call-btn">
📞 কল করুন
</a>

<a href="${doctor.map || "#"}"
target="_blank"
class="map-btn">
📍 Google Map
</a>

</div>

</div>

`;

    } catch (e) {

        console.error(e);

        doctorDetails.innerHTML = `
        <div class="loading-box">
            ❌ তথ্য লোড করতে সমস্যা হয়েছে।
        </div>`;

    }

}

loadDoctor();