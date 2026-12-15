import { db } from "./firebase.js";

import {
    collection,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const form = document.getElementById("complaintForm");
const successBox = document.getElementById("successBox");

form.addEventListener("submit", async (e) => {

    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const email = document.getElementById("email").value.trim();
    const union = document.getElementById("union").value;
    const type = document.getElementById("type").value;
    const subject = document.getElementById("subject").value.trim();
    const message = document.getElementById("message").value.trim();

    // Validation
    if (name === "" || phone === "" || type === "" || subject === "" || message === "") {

        alert("অনুগ্রহ করে সকল প্রয়োজনীয় তথ্য পূরণ করুন।");
        return;

    }

    if (!/^01\d{9}$/.test(phone)) {

        alert("সঠিক মোবাইল নম্বর লিখুন।");
        return;

    }

    try {

        await addDoc(collection(db, "complaints"), {

            name: name,
            phone: phone,
            email: email,
            union: union,
            type: type,
            subject: subject,
            message: message,

            status: "Pending",

            createdAt: serverTimestamp()

        });

        form.reset();

        successBox.style.display = "block";

        successBox.scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {

        console.error(error);

        alert("❌ অভিযোগ জমা দিতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");

    }

});