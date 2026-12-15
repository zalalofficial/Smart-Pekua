import { db } from "./firebase.js";

import {
    collection,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const form = document.getElementById("hospitalForm");

form.addEventListener("submit", async (e) => {

    e.preventDefault();

    try {

        await addDoc(collection(db, "hospitals"), {

            name: document.getElementById("name").value.trim(),

            type: document.getElementById("type").value,

            union: document.getElementById("union").value.trim(),

            address: document.getElementById("address").value.trim(),

            phone: document.getElementById("phone").value.trim(),

            ambulance: document.getElementById("ambulance").value.trim(),

            map: document.getElementById("map").value.trim(),

            image: document.getElementById("image").value.trim() || "hospital-default.jpg",

            status: document.getElementById("status").value,

            createdAt: serverTimestamp()

        });

        alert("✅ হাসপাতাল সফলভাবে যোগ হয়েছে");

        window.location.href = "admin-hospitals.html";

    } catch (error) {

        console.error(error);

        alert("❌ হাসপাতাল যোগ করা যায়নি\n\n" + error.message);

    }

});