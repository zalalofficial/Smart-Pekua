import { db } from "./firebase.js";

import {
    collection,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


const form = document.getElementById("creatorForm");


form.addEventListener("submit", async (e) => {

    e.preventDefault();


    const creator = {

        // Page / Channel
        pageName:
            document.getElementById("pageName").value.trim(),

        // Admin / Director
        adminName:
            document.getElementById("adminName").value.trim(),

        // Category
        category:
            document.getElementById("category").value.trim(),

        // Location
        location:
            document.getElementById("location").value.trim(),

        // Phone
        phone:
            document.getElementById("phone").value.trim(),

        // Image
        image:
            document.getElementById("image").value.trim(),

        // Facebook
        facebook:
            document.getElementById("facebook").value.trim(),

        // YouTube
        youtube:
            document.getElementById("youtube").value.trim(),

        // WhatsApp
        whatsapp:
            document.getElementById("whatsapp").value.trim(),

        // Description
        description:
            document.getElementById("description").value.trim(),

        // Created Time
        createdAt: serverTimestamp()

    };


    try {

        await addDoc(
            collection(db, "content_creators"),
            creator
        );


        alert(
            "✅ Content Creator সফলভাবে যোগ হয়েছে"
        );


        form.reset();


        window.location.href =
            "admin-content-creators.html";


    } catch (error) {

        console.error(error);


        alert(
            "❌ তথ্য সংরক্ষণ করা যায়নি\n\n" +
            error.message
        );

    }

});