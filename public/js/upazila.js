import { db } from "./firebase.js";

import {
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const container = document.getElementById("upazilaContainer");
const searchInput = document.getElementById("searchUpazila");

let upazilas = [];

async function loadUpazila() {

    try {

        const snapshot = await getDocs(collection(db, "upazila"));

        upazilas = [];

        snapshot.forEach(doc => {

            upazilas.push({
                id: doc.id,
                ...doc.data()
            });

        });

        renderUpazila(upazilas);

    } catch (err) {

        console.error(err);

        container.innerHTML = `
        <div class="loading-box">
            ❌ তথ্য লোড করা যায়নি।
        </div>
        `;

    }

}

function renderUpazila(data) {

    if (data.length === 0) {

        container.innerHTML = `
        <div class="loading-box">
            😔 কোন উপজেলা পাওয়া যায়নি।
        </div>
        `;
        return;

    }

    container.innerHTML = data.map(item => `

<div class="upazila-card">

<img
class="upazila-image"
src="${item.image || 'images/upazila/default.jpg'}"
onerror="this.src='images/upazila/default.jpg'">

<div class="upazila-content">

<h2 class="upazila-title">
${item.name || ""}
</h2>

<p class="upazila-description">
${item.description || ""}
</p>

<div class="info-box">

<div class="info-item">
<div class="info-icon">👥</div>
<div class="info-content">
<div class="info-title">জনসংখ্যা</div>
<div class="info-text">${item.population || "-"}</div>
</div>
</div>

<div class="info-item">
<div class="info-icon">🌍</div>
<div class="info-content">
<div class="info-title">আয়তন</div>
<div class="info-text">${item.area || "-"}</div>
</div>
</div>

<div class="info-item">
<div class="info-icon">🏘️</div>
<div class="info-content">
<div class="info-title">ইউনিয়ন</div>
<div class="info-text">${item.union || "-"}</div>
</div>
</div>

<div class="info-item">
<div class="info-icon">📍</div>
<div class="info-content">
<div class="info-title">জেলা</div>
<div class="info-text">${item.district || "-"}</div>
</div>
</div>

<div class="info-item">
<div class="info-icon">☎️</div>
<div class="info-content">
<div class="info-title">ফোন</div>
<div class="info-text">${item.phone || "-"}</div>
</div>
</div>

<div class="info-item">
<div class="info-icon">🌐</div>
<div class="info-content">
<div class="info-title">ওয়েবসাইট</div>
<div class="info-text">
<a href="${item.website || '#'}" target="_blank">
${item.website || "-"}
</a>
</div>
</div>
</div>

</div>

<div class="button-group">

<a href="tel:${item.phone || ""}" class="call-btn">
📞 কল করুন
</a>

<a href="${item.map || "#"}"
target="_blank"
class="map-btn">
📍 Google Map
</a>

</div>

</div>

</div>

`).join("");

}

searchInput.addEventListener("input", () => {

    const value = searchInput.value.toLowerCase();

    const filtered = upazilas.filter(item =>
        (item.name || "").toLowerCase().includes(value)
    );

    renderUpazila(filtered);

});

loadUpazila();