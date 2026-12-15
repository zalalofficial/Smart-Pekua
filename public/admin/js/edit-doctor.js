import { db } from "./firebase.js";

import {
    doc,
    getDoc,
    updateDoc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const params = new URLSearchParams(window.location.search);

const doctorId = params.get("id");

const form = document.getElementById("doctorForm");

async function loadDoctor() {

    if (!doctorId) {

        alert("Doctor ID পাওয়া যায়নি");

        window.location.href = "admin-doctors.html";

        return;

    }

    try {

        const ref = doc(db, "doctors", doctorId);

        const snap = await getDoc(ref);

        if (!snap.exists()) {

            alert("ডাক্তার পাওয়া যায়নি");

            window.location.href = "admin-doctors.html";

            return;

        }

        const doctor = snap.data();

        document.getElementById("name").value = doctor.name || "";

        document.getElementById("specialist").value = doctor.specialist || "";

        document.getElementById("degree").value = doctor.degree || "";

        document.getElementById("hospital").value = doctor.hospital || "";

        document.getElementById("chamber").value = doctor.chamber || "";

        document.getElementById("phone").value = doctor.phone || "";

        document.getElementById("time").value = doctor.time || "";

        document.getElementById("upazila").value = doctor.upazila || "";

        document.getElementById("description").value = doctor.description || "";

        document.getElementById("image").value = doctor.image || "";

        document.getElementById("map").value = doctor.map || "";

        document.getElementById("status").value = doctor.status || "active";

    } catch (error) {

        console.error(error);

        alert("তথ্য লোড করা যায়নি");

    }

}

form.addEventListener("submit", async (e) => {

    e.preventDefault();

    try {

        await updateDoc(doc(db, "doctors", doctorId), {

            name: document.getElementById("name").value.trim(),

            specialist: document.getElementById("specialist").value.trim(),

            degree: document.getElementById("degree").value.trim(),

            hospital: document.getElementById("hospital").value.trim(),

            chamber: document.getElementById("chamber").value.trim(),

            phone: document.getElementById("phone").value.trim(),

            time: document.getElementById("time").value.trim(),

            upazila: document.getElementById("upazila").value.trim(),

            description: document.getElementById("description").value.trim(),

            image: document.getElementById("image").value.trim(),

            map: document.getElementById("map").value.trim(),

            status: document.getElementById("status").value

        });

        alert("✅ ডাক্তারের তথ্য সফলভাবে আপডেট হয়েছে");

        window.location.href = "admin-doctors.html";

    } catch (error) {

        console.error(error);

        alert("❌ Update করা যায়নি");

    }

});

loadDoctor();