/* ==========================
   SMART PEKUA
   Add Notice
========================== */


/* ==========================
   Firebase
========================== */

import { db } from "./firebase.js";

import {
    collection,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


/* ==========================
   Elements
========================== */

const noticeForm =
    document.getElementById("noticeForm");

const noticeTitle =
    document.getElementById("noticeTitle");

const noticeCategory =
    document.getElementById("noticeCategory");

const noticeDate =
    document.getElementById("noticeDate");

const noticeDescription =
    document.getElementById("noticeDescription");

const noticeImage =
    document.getElementById("noticeImage");

const noticeStatus =
    document.getElementById("noticeStatus");

const saveNoticeBtn =
    document.getElementById("saveNoticeBtn");

const formMessage =
    document.getElementById("formMessage");


/* ==========================
   Set Today's Date
========================== */

function setTodayDate() {

    const today =
        new Date();

    const year =
        today.getFullYear();

    const month =
        String(
            today.getMonth() + 1
        ).padStart(2, "0");

    const day =
        String(
            today.getDate()
        ).padStart(2, "0");

    noticeDate.value =
        `${year}-${month}-${day}`;

}


/* ==========================
   Show Message
========================== */

function showMessage(
    message,
    type = "success"
) {

    formMessage.textContent =
        message;

    formMessage.className =
        `form-message ${type}`;

}


/* ==========================
   Clear Message
========================== */

function clearMessage() {

    formMessage.textContent =
        "";

    formMessage.className =
        "form-message";

}


/* ==========================
   Form Submit
========================== */

noticeForm.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();

        clearMessage();


        /* ==========================
           Get Values
        ========================== */

        const title =
            noticeTitle.value.trim();

        const category =
            noticeCategory.value.trim();

        const date =
            noticeDate.value;

        const description =
            noticeDescription.value.trim();

        const image =
            noticeImage.value.trim();

        const status =
            noticeStatus.value;


        /* ==========================
           Validation
        ========================== */

        if (!title) {

            showMessage(
                "⚠️ নোটিশের শিরোনাম লিখুন।",
                "error"
            );

            noticeTitle.focus();

            return;

        }


        if (!category) {

            showMessage(
                "⚠️ নোটিশের ধরন নির্বাচন করুন।",
                "error"
            );

            noticeCategory.focus();

            return;

        }


        if (!date) {

            showMessage(
                "⚠️ নোটিশের তারিখ নির্বাচন করুন।",
                "error"
            );

            noticeDate.focus();

            return;

        }


        if (!description) {

            showMessage(
                "⚠️ নোটিশের বিস্তারিত তথ্য লিখুন।",
                "error"
            );

            noticeDescription.focus();

            return;

        }


        /* ==========================
           Loading State
        ========================== */

        saveNoticeBtn.disabled =
            true;

        saveNoticeBtn.textContent =
            "⏳ নোটিশ সংরক্ষণ হচ্ছে...";


        try {


            /* ==========================
               Firestore Data
            ========================== */

            const noticeData = {

                title: title,

                category: category,

                date: date,

                description: description,

                image: image,

                status: status,

                createdAt:
                    serverTimestamp(),

                updatedAt:
                    serverTimestamp()

            };


            /* ==========================
               Save to Firestore
            ========================== */

            const docRef =
                await addDoc(
                    collection(
                        db,
                        "notices"
                    ),
                    noticeData
                );


            console.log(
                "Notice saved successfully:",
                docRef.id
            );


            /* ==========================
               Success
            ========================== */

            showMessage(
                "✅ নোটিশ সফলভাবে সংরক্ষণ করা হয়েছে।",
                "success"
            );


            saveNoticeBtn.textContent =
                "✅ সফলভাবে সংরক্ষিত";


            /* ==========================
               Reset Form
            ========================== */

            noticeForm.reset();

            setTodayDate();


            /* ==========================
               Redirect
            ========================== */

            setTimeout(
                () => {

                    window.location.href =
                        "admin-notices.html";

                },
                1200
            );


        }

        catch (error) {


            console.error(
                "Notice save error:",
                error
            );


            showMessage(
                "❌ নোটিশ সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।",
                "error"
            );


            saveNoticeBtn.disabled =
                false;

            saveNoticeBtn.textContent =
                "📢 নোটিশ প্রকাশ করুন";

        }

    }
);


/* ==========================
   Start
========================== */

setTodayDate();