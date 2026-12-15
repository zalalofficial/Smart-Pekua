// =========================================
// SMART PEKUA
// Advertisement Application
// =========================================

import { db } from "./firebase.js";

import {
    collection,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const form = document.getElementById("advertiseForm");
const successBox = document.getElementById("advertiseSuccess");

if (form) {

    form.addEventListener("submit", async (e) => {

        e.preventDefault();

        const businessName =
            document.getElementById("businessName").value.trim();

        const contactName =
            document.getElementById("contactName").value.trim();

        const phone =
            document.getElementById("phone").value.trim();

        const email =
            document.getElementById("email").value.trim();

        const address =
            document.getElementById("address").value.trim();

        const advertisementType =
            document.getElementById("advertisementType").value;

        const subject =
            document.getElementById("subject").value.trim();

        const description =
            document.getElementById("description").value.trim();

        const duration =
            document.getElementById("duration").value;

        const imageUrlElement =
            document.getElementById("imageUrl");

        const imageUrl =
            imageUrlElement
                ? imageUrlElement.value.trim()
                : "";

        // =====================================
        // Validation
        // =====================================

        if (
            businessName === "" ||
            contactName === "" ||
            phone === "" ||
            address === "" ||
            advertisementType === "" ||
            subject === "" ||
            description === "" ||
            duration === ""
        ) {

            alert(
                "অনুগ্রহ করে সকল প্রয়োজনীয় তথ্য পূরণ করুন।"
            );

            return;
        }

        if (!/^01\d{9}$/.test(phone)) {

            alert(
                "সঠিক মোবাইল নম্বর লিখুন।"
            );

            return;
        }

        // =====================================
        // Submit Button
        // =====================================

        const submitButton =
            form.querySelector(".advertise-submit-btn");

        if (submitButton) {

            submitButton.disabled = true;

            submitButton.textContent =
                "⏳ আবেদন জমা হচ্ছে...";
        }

        // =====================================
        // Firestore
        // =====================================

        try {

            await addDoc(
                collection(db, "advertisements"),
                {

                    businessName: businessName,

                    contactName: contactName,

                    phone: phone,

                    email: email,

                    address: address,

                    advertisementType:
                        advertisementType,

                    subject: subject,

                    description: description,

                    duration: duration,

                    imageUrl: imageUrl,

                    status: "Pending",

                    createdAt:
                        serverTimestamp()
                }
            );

            // =================================
            // Success
            // =================================

            form.reset();

            if (successBox) {

                successBox.style.display = "block";

                successBox.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });
            }

        } catch (error) {

            console.error(
                "Advertisement Submit Error:",
                error
            );

            alert(
                "❌ বিজ্ঞাপনের আবেদন জমা দিতে সমস্যা হয়েছে। আবার চেষ্টা করুন।"
            );

            if (submitButton) {

                submitButton.disabled = false;

                submitButton.textContent =
                    "📢 বিজ্ঞাপনের আবেদন করুন";
            }
        }

    });

}