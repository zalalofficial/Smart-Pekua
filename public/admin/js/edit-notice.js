/* ==========================
   SMART PEKUA
   Edit Notice
========================== */

import { db } from "./firebase.js";

import {
    doc,
    getDoc,
    updateDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


/* ==========================
   Elements
========================== */

const noticeForm =
    document.getElementById("noticeForm");

const loadingMessage =
    document.getElementById("loadingMessage");

const updateNoticeBtn =
    document.getElementById("updateNoticeBtn");

const formMessage =
    document.getElementById("formMessage");


/* ==========================
   Get Notice ID
========================== */

const urlParams =
    new URLSearchParams(window.location.search);

const noticeId =
    urlParams.get("id");


/* ==========================
   Check Required Elements
========================== */

if (
    !noticeForm ||
    !loadingMessage ||
    !updateNoticeBtn ||
    !formMessage
) {

    console.error(
        "Edit Notice: Required HTML elements not found."
    );

}


/* ==========================
   Check Notice ID
========================== */

if (!noticeId) {

    loadingMessage.textContent =
        "❌ নোটিশের ID পাওয়া যায়নি।";

    showMessage(
        "❌ ভুল বা অসম্পূর্ণ Edit Link।",
        "error"
    );

} else {

    loadNotice();

}


/* ==========================
   Load Notice
========================== */

async function loadNotice() {

    try {

        loadingMessage.textContent =
            "⏳ নোটিশের তথ্য লোড হচ্ছে...";


        const noticeRef =
            doc(
                db,
                "notices",
                noticeId
            );


        const noticeSnap =
            await getDoc(noticeRef);


        /* ==========================
           Notice Not Found
        ========================== */

        if (!noticeSnap.exists()) {

            loadingMessage.textContent =
                "❌ এই নোটিশটি পাওয়া যায়নি।";

            return;

        }


        /* ==========================
           Get Data
        ========================== */

        const notice =
            noticeSnap.data();


        /* ==========================
           Fill Form
        ========================== */

        const titleInput =
            document.getElementById(
                "noticeTitle"
            );

        const categoryInput =
            document.getElementById(
                "noticeCategory"
            );

        const dateInput =
            document.getElementById(
                "noticeDate"
            );

        const descriptionInput =
            document.getElementById(
                "noticeDescription"
            );

        const imageInput =
            document.getElementById(
                "noticeImage"
            );

        const statusInput =
            document.getElementById(
                "noticeStatus"
            );


        if (titleInput) {

            titleInput.value =
                notice.title || "";

        }


        if (categoryInput) {

            categoryInput.value =
                notice.category || "";

        }


        if (dateInput) {

            dateInput.value =
                notice.date || "";

        }


        if (descriptionInput) {

            descriptionInput.value =
                notice.description || "";

        }


        if (imageInput) {

            imageInput.value =
                notice.image || "";

        }


        if (statusInput) {

            statusInput.value =
                notice.status || "published";

        }


        /* ==========================
           Show Form
        ========================== */

        loadingMessage.style.display =
            "none";

        noticeForm.style.display =
            "block";


    }

    catch (error) {

        console.error(
            "Notice loading error:",
            error
        );


        loadingMessage.textContent =
            "❌ নোটিশের তথ্য লোড করা যায়নি।";


        showMessage(
            "❌ নোটিশ লোড করতে সমস্যা হয়েছে।",
            "error"
        );

    }

}


/* ==========================
   Update Notice
========================== */

if (noticeForm) {

    noticeForm.addEventListener(
        "submit",
        async (event) => {

            event.preventDefault();


            /* ==========================
               Disable Button
            ========================== */

            updateNoticeBtn.disabled =
                true;

            updateNoticeBtn.textContent =
                "⏳ আপডেট হচ্ছে...";


            /* ==========================
               Get Values
            ========================== */

            const title =
                document.getElementById(
                    "noticeTitle"
                ).value.trim();


            const category =
                document.getElementById(
                    "noticeCategory"
                ).value;


            const date =
                document.getElementById(
                    "noticeDate"
                ).value;


            const description =
                document.getElementById(
                    "noticeDescription"
                ).value.trim();


            const image =
                document.getElementById(
                    "noticeImage"
                ).value.trim();


            const status =
                document.getElementById(
                    "noticeStatus"
                ).value;


            /* ==========================
               Validation
            ========================== */

            if (
                !title ||
                !category ||
                !date ||
                !description
            ) {

                showMessage(
                    "⚠️ প্রয়োজনীয় সব তথ্য পূরণ করুন।",
                    "error"
                );

                resetButton();

                return;

            }


            /* ==========================
               Update Firestore
            ========================== */

            try {

                const noticeRef =
                    doc(
                        db,
                        "notices",
                        noticeId
                    );


                await updateDoc(
                    noticeRef,
                    {

                        title: title,

                        category: category,

                        date: date,

                        description: description,

                        image: image || "",

                        status: status,

                        updatedAt:
                            serverTimestamp()

                    }
                );


                /* ==========================
                   Success
                ========================== */

                showMessage(
                    "✅ নোটিশ সফলভাবে আপডেট হয়েছে।",
                    "success"
                );


                updateNoticeBtn.textContent =
                    "✅ আপডেট সম্পন্ন";


                /* ==========================
                   Return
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
                    "Notice update error:",
                    error
                );


                showMessage(
                    "❌ নোটিশ আপডেট করা যায়নি। আবার চেষ্টা করুন।",
                    "error"
                );


                resetButton();

            }

        }
    );

}


/* ==========================
   Show Message
========================== */

function showMessage(
    message,
    type
) {

    if (!formMessage) {

        return;

    }


    formMessage.textContent =
        message;


    formMessage.className =
        "form-message " + type;

}


/* ==========================
   Reset Button
========================== */

function resetButton() {

    if (!updateNoticeBtn) {

        return;

    }


    updateNoticeBtn.disabled =
        false;


    updateNoticeBtn.textContent =
        "💾 নোটিশ আপডেট করুন";

}