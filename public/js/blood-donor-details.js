import { db } from "./firebase.js";

import {
doc,
getDoc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const donorContainer = document.getElementById("donorDetails");

const params = new URLSearchParams(window.location.search);
const donorId = params.get("id");

if (!donorId) {

donorContainer.innerHTML = `
<div class="details-card">
    <h2>❌ Donor পাওয়া যায়নি</h2>
</div>
`;

throw new Error("Donor ID Missing");

}

async function loadDonor() {

donorContainer.innerHTML = `
<div class="details-card">
    <h2 style="text-align:center">
        ⏳ তথ্য লোড হচ্ছে...
    </h2>
</div>
`;


try {

    const ref = doc(db, "blood_donors", donorId);

    const snap = await getDoc(ref);


    if (!snap.exists()) {

        donorContainer.innerHTML = `
        <div class="details-card">
            <h2>❌ Donor পাওয়া যায়নি</h2>
        </div>
        `;

        return;

    }


    const donor = snap.data();


    // Status Mapping

    const statusMap = {

        available: {
            text: "🟢 রক্ত দিতে পারবেন",
            class: "status-available"
        },

        busy: {
            text: "🔴 বর্তমানে রক্ত দিতে পারবেন না",
            class: "status-busy"
        },

        emergency: {
            text: "🟡 জরুরি প্রয়োজনে যোগাযোগ করুন",
            class: "status-emergency"
        },

        pending: {
            text: "🔵 যাচাই চলছে",
            class: "status-pending"
        }

    };


    const donorStatus =
        statusMap[(donor.status || "").toLowerCase()] ||
        statusMap.pending;


    // বর্তমানে রক্ত দিতে প্রস্তুত কি না

    let readyText = "উল্লেখ নেই";
    let readyClass = "";


    if (donor.ready === "হ্যাঁ") {

        readyText = "🟢 হ্যাঁ, বর্তমানে রক্ত দিতে প্রস্তুত";
        readyClass = "status-available";

    } else if (donor.ready === "না") {

        readyText = "🔴 না, বর্তমানে রক্ত দিতে প্রস্তুত নন";
        readyClass = "status-busy";

    }


    donorContainer.innerHTML = `

<div class="details-card"><img
src="images/blood-donors/${donor.image || "avatar.png"}"
class="details-image"
onerror="this.src='images/avatar.png'">

<div class="details-content"><h2 class="details-name">${donor.name || "নাম উল্লেখ নেই"}

</h2><div class="blood-group">🩸 ${donor.blood || "রক্তের গ্রুপ উল্লেখ নেই"}

</div><div class="details-item">🎂 <strong>বয়স:</strong>

${donor.age || "উল্লেখ নেই"}

</div><div class="details-item">📍 <strong>ঠিকানা:</strong>

${donor.address || "উল্লেখ নেই"}

</div><div class="details-item">📞 <strong>মোবাইল:</strong>

${donor.phone || "সংগ্রহ করা হচ্ছে"}

</div><div class="details-item">👤 <strong>লিঙ্গ:</strong>

${donor.gender || "উল্লেখ নেই"}

</div><div class="details-item">💼 <strong>পেশা:</strong>

${donor.profession || "উল্লেখ নেই"}

</div><div class="details-item">📅 <strong>শেষ রক্তদানের তারিখ:</strong>

${donor.lastDonate || "উল্লেখ নেই"}

</div><div class="details-item">🩸 <strong>বর্তমানে রক্ত দিতে প্রস্তুত:</strong>

<span class="${readyClass}">${readyText}

</span></div><div class="details-item"><strong>স্ট্যাটাস:</strong>

<span class="${donorStatus.class}">${donorStatus.text}

</span></div>${
donor.extraInfo
?

`

<div class="details-item">📝 <strong>অতিরিক্ত তথ্য:</strong>

<div class="extra-info">${donor.extraInfo}

</div></div>
`:

""

}

<div class="details-buttons">${
donor.phone
?

`<a href="tel:${donor.phone}" class="call-btn">

📞 এখনই কল করুন

</a>`

:

`<span class="disabled-btn">

📵 নম্বর সংযুক্ত নেই

</span>`

}

</div></div></div>`;

} catch (error) {

    console.error(error);

    donorContainer.innerHTML = `
    <div class="details-card">
        <h2 style="text-align:center">
            ❌ তথ্য লোড করা যায়নি
        </h2>
        <p style="text-align:center">
            আবার চেষ্টা করুন
        </p>
    </div>
    `;

}

}

loadDonor();