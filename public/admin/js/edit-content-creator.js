import { db } from "./firebase.js";

import {
    doc,
    getDoc,
    updateDoc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


const form = document.getElementById("creatorForm");
const loading = document.getElementById("loading");


/* ==========================
   Get Creator ID
========================== */

const params =
    new URLSearchParams(window.location.search);

const creatorId =
    params.get("id");


/* ==========================
   Check ID
========================== */

if(!creatorId){

    loading.innerHTML = `
        ❌ Creator ID পাওয়া যায়নি।
        <br><br>

        <a href="admin-content-creators.html">
            ← Creator List-এ ফিরে যান
        </a>
    `;

}


/* ==========================
   Load Creator
========================== */

async function loadCreator(){

    if(!creatorId){

        return;

    }


    try{

        const creatorRef =
            doc(
                db,
                "content_creators",
                creatorId
            );


        const creatorSnap =
            await getDoc(creatorRef);


        if(!creatorSnap.exists()){

            loading.innerHTML = `
                😔 এই Content Creator-এর তথ্য পাওয়া যায়নি.
                <br><br>

                <a href="admin-content-creators.html">
                    ← Creator List-এ ফিরে যান
                </a>
            `;

            return;

        }


        const creator =
            creatorSnap.data();


        /* ==========================
           Fill Form
        ========================== */

        document.getElementById("pageName").value =
            creator.pageName || "";


        document.getElementById("adminName").value =
            creator.adminName || "";


        document.getElementById("category").value =
            creator.category || "";


        document.getElementById("location").value =
            creator.location || "";


        document.getElementById("phone").value =
            creator.phone || "";


        document.getElementById("image").value =
            creator.image || "";


        document.getElementById("facebook").value =
            creator.facebook || "";


        document.getElementById("youtube").value =
            creator.youtube || "";


        document.getElementById("whatsapp").value =
            creator.whatsapp || "";


        document.getElementById("description").value =
            creator.description || "";


        /* ==========================
           Show Form
        ========================== */

        loading.style.display = "none";

        form.style.display = "block";


    }

    catch(error){

        console.error(error);

        loading.innerHTML = `
            ❌ তথ্য লোড করা যায়নি।
            <br><br>
            ${error.message}
        `;

    }

}


/* ==========================
   Update Creator
========================== */

form.addEventListener("submit", async (e) => {

    e.preventDefault();


    if(!creatorId){

        alert("❌ Creator ID পাওয়া যায়নি।");

        return;

    }


    const pageName =
        document.getElementById("pageName")
        .value
        .trim();


    if(!pageName){

        alert("⚠️ পেজ / চ্যানেলের নাম লিখুন।");

        return;

    }


    const updatedData = {

        pageName:

            pageName,


        adminName:

            document.getElementById("adminName")
            .value
            .trim(),


        category:

            document.getElementById("category")
            .value
            .trim(),


        location:

            document.getElementById("location")
            .value
            .trim(),


        phone:

            document.getElementById("phone")
            .value
            .trim(),


        image:

            document.getElementById("image")
            .value
            .trim(),


        facebook:

            document.getElementById("facebook")
            .value
            .trim(),


        youtube:

            document.getElementById("youtube")
            .value
            .trim(),


        whatsapp:

            document.getElementById("whatsapp")
            .value
            .trim(),


        description:

            document.getElementById("description")
            .value
            .trim()

    };


    /* ==========================
       Update Firebase
    ========================== */

    try{

        const creatorRef =
            doc(
                db,
                "content_creators",
                creatorId
            );


        await updateDoc(
            creatorRef,
            updatedData
        );


        alert(
            "✅ Content Creator-এর তথ্য সফলভাবে আপডেট হয়েছে।"
        );


        window.location.href =
            "admin-content-creators.html";


    }

    catch(error){

        console.error(error);

        alert(
            "❌ তথ্য আপডেট করা যায়নি।\n\n" +
            error.message
        );

    }

});


/* ==========================
   Start
========================== */

loadCreator();