import { db } from "./firebase.js";

import {
    doc,
    getDoc,
    updateDoc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const params = new URLSearchParams(window.location.search);

const hospitalId = params.get("id");

const form = document.getElementById("hospitalForm");

async function loadHospital() {

    if (!hospitalId) {

        alert("Hospital ID পাওয়া যায়নি");

        window.location.href = "admin-hospitals.html";

        return;

    }

    try {

        const ref = doc(db, "hospitals", hospitalId);

        const snap = await getDoc(ref);

        if (!snap.exists()) {

            alert("হাসপাতাল পাওয়া যায়নি");

            window.location.href = "admin-hospitals.html";

            return;

        }

        const hospital = snap.data();

        document.getElementById("name").value = hospital.name || "";

        document.getElementById("type").value = hospital.type || "";

        document.getElementById("union").value = hospital.union || "";

        document.getElementById("address").value = hospital.address || "";

        document.getElementById("phone").value = hospital.phone || "";

        document.getElementById("ambulance").value = hospital.ambulance || "";

        document.getElementById("map").value = hospital.map || "";

        document.getElementById("image").value = hospital.image || "";

        document.getElementById("status").value = hospital.status || "active";

    } catch (error) {

        console.error(error);

        alert("তথ্য লোড করা যায়নি");

    }

}

form.addEventListener("submit", async (e) => {

    e.preventDefault();

    try {

        await updateDoc(doc(db, "hospitals", hospitalId), {

            name: document.getElementById("name").value.trim(),

            type: document.getElementById("type").value,

            union: document.getElementById("union").value.trim(),

            address: document.getElementById("address").value.trim(),

            phone: document.getElementById("phone").value.trim(),

            ambulance: document.getElementById("ambulance").value.trim(),

            map: document.getElementById("map").value.trim(),

            image: document.getElementById("image").value.trim(),

            status: document.getElementById("status").value

        });

        alert("✅ হাসপাতালের তথ্য সফলভাবে আপডেট হয়েছে");

        window.location.href = "admin-hospitals.html";

    } catch (error) {

        console.error(error);

        alert("❌ Update করা যায়নি");

    }

});

loadHospital();