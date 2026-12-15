import { db } from "./firebase.js";

import {
    collection,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


// ===============================
// Elements
// ===============================

const form = document.getElementById("doctorForm");

const doctorImage = document.getElementById("doctorImage");
const doctorPreview = document.getElementById("doctorPreview");


// ===============================
// Doctor Image Preview
// ===============================

if (doctorImage && doctorPreview) {

    doctorImage.addEventListener("change", () => {

        const imageName = doctorImage.value.trim();

        if (imageName) {

            doctorPreview.src =
                "../images/doctors/" + imageName;

        } else {

            doctorPreview.src =
                "../images/avatar.png";

        }

    });

}


// ===============================
// Add Doctor
// ===============================

form.addEventListener("submit", async (e) => {

    e.preventDefault();


    try {

        // ===============================
        // Get Image Filename
        // ===============================

        const selectedImage =
            doctorImage?.value.trim() || "avatar.png";


        // ===============================
        // Save to Firestore
        // ===============================

        await addDoc(collection(db, "doctors"), {

            name:
                document.getElementById("name").value.trim(),

            specialist:
                document.getElementById("specialist").value.trim(),

            degree:
                document.getElementById("degree").value.trim(),

            hospital:
                document.getElementById("hospital").value.trim(),

            chamber:
                document.getElementById("chamber").value.trim(),

            phone:
                document.getElementById("phone").value.trim(),

            time:
                document.getElementById("time").value.trim(),

            upazila:
                document.getElementById("upazila").value.trim(),

            description:
                document.getElementById("description").value.trim(),

            // শুধু filename
            // যেমন: hamidullah-mehedi.jpg
            image:
                selectedImage,

            map:
                document.getElementById("map").value.trim(),

            status:
                document.getElementById("status").value,

            createdAt:
                serverTimestamp()

        });


        // ===============================
        // Success
        // ===============================

        alert("✅ নতুন ডাক্তার সফলভাবে যোগ হয়েছে");


        // Admin Doctor List
        window.location.href =
            "admin-doctors.html";


    } catch (error) {

        console.error(
            "Doctor Add Error:",
            error
        );

        alert(
            "❌ ডাক্তার যোগ করা যায়নি\n\n" +
            error.message
        );

    }

});