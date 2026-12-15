/* ==========================
   SMART PEKUA
   Notice Details
========================== */

import { db } from "./firebase.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";



/* ==========================
   Elements
========================== */

const loadingMessage =
    document.getElementById(
        "loadingMessage"
    );


const errorMessage =
    document.getElementById(
        "errorMessage"
    );


const errorText =
    document.getElementById(
        "errorText"
    );


const noticeDetails =
    document.getElementById(
        "noticeDetails"
    );


const noticeCategory =
    document.getElementById(
        "noticeCategory"
    );


const noticeStatus =
    document.getElementById(
        "noticeStatus"
    );


const noticeTitle =
    document.getElementById(
        "noticeTitle"
    );


const noticeDate =
    document.getElementById(
        "noticeDate"
    );


const noticeDescription =
    document.getElementById(
        "noticeDescription"
    );


const noticeImageWrapper =
    document.getElementById(
        "noticeImageWrapper"
    );


const noticeImage =
    document.getElementById(
        "noticeImage"
    );


const shareNoticeBtn =
    document.getElementById(
        "shareNoticeBtn"
    );


const shareNoticeBtnBottom =
    document.getElementById(
        "shareNoticeBtnBottom"
    );



/* ==========================
   Get Notice ID
========================== */

const urlParams =
    new URLSearchParams(
        window.location.search
    );


const noticeId =
    urlParams.get("id");



/* ==========================
   Check ID
========================== */

if (!noticeId) {

    showError(
        "নোটিশের ID পাওয়া যায়নি।"
    );

} else {

    loadNotice();

}



/* ==========================
   Load Notice
========================== */

async function loadNotice() {

    try {

        const noticeRef =
            doc(
                db,
                "notices",
                noticeId
            );


        const noticeSnap =
            await getDoc(
                noticeRef
            );


        /* Notice not found */

        if (!noticeSnap.exists()) {

            showError(
                "এই নোটিশটি পাওয়া যায়নি বা মুছে ফেলা হয়েছে।"
            );

            return;

        }


        const notice =
            noticeSnap.data();



        /* ==========================
           Published Check
        ========================== */

        const status =
            String(
                notice.status || ""
            )
            .trim()
            .toLowerCase();


        if (status !== "published") {

            showError(
                "এই নোটিশটি বর্তমানে প্রকাশিত নয়।"
            );

            return;

        }



        /* ==========================
           Fill Category
        ========================== */

        noticeCategory.textContent =
            notice.category ||
            "সাধারণ";



        /* ==========================
           Status
        ========================== */

        noticeStatus.textContent =
            "✅ প্রকাশিত";



        /* ==========================
           Title
        ========================== */

        noticeTitle.textContent =
            notice.title ||
            "নোটিশ";



        /* ==========================
           Date
        ========================== */

        const formattedDate =
            formatDate(
                notice.date
            );


        if (formattedDate) {

            noticeDate.textContent =
                `📅 ${formattedDate}`;

        } else {

            noticeDate.textContent =
                "📅 তারিখ উল্লেখ নেই";

        }



        /* ==========================
           Description
        ========================== */

        noticeDescription.textContent =
            notice.description ||
            "নোটিশের কোনো বিস্তারিত তথ্য পাওয়া যায়নি।";



        /* ==========================
           Image
        ========================== */

        if (notice.image) {

            noticeImage.src =
                notice.image;

            noticeImage.alt =
                notice.title ||
                "নোটিশের ছবি";


            noticeImageWrapper.style.display =
                "block";


            noticeImage.onerror =
                () => {

                    noticeImageWrapper.style.display =
                        "none";

                };

        } else {

            noticeImageWrapper.style.display =
                "none";

        }



        /* ==========================
           Page Title
        ========================== */

        document.title =
            `${notice.title || "নোটিশ"} - Smart Pekua`;



        /* ==========================
           Show Notice
        ========================== */

        loadingMessage.style.display =
            "none";


        errorMessage.style.display =
            "none";


        noticeDetails.style.display =
            "block";

    }

    catch (error) {

        console.error(
            "Notice details loading error:",
            error
        );


        showError(
            "নোটিশের তথ্য লোড করা যায়নি। আবার চেষ্টা করুন।"
        );

    }

}



/* ==========================
   Show Error
========================== */

function showError(message) {

    loadingMessage.style.display =
        "none";


    noticeDetails.style.display =
        "none";


    errorMessage.style.display =
        "block";


    if (errorText) {

        errorText.textContent =
            message;

    }

}



/* ==========================
   Date Format
========================== */

function formatDate(dateString) {

    if (!dateString) {

        return "";

    }


    const parts =
        String(dateString).split("-");


    if (parts.length !== 3) {

        return dateString;

    }


    return `${parts[2]}-${parts[1]}-${parts[0]}`;

}



/* ==========================
   Share
========================== */

async function shareNotice() {

    const title =
        noticeTitle.textContent ||
        "নোটিশ - Smart Pekua";


    const text =
        `${title}\n\nSmart Pekua`;


    const url =
        window.location.href;



    /* Native Share */

    if (
        navigator.share
    ) {

        try {

            await navigator.share({

                title: title,

                text: text,

                url: url

            });

        }

        catch (error) {

            /*
             * User share cancel করলে
             * কিছু করার দরকার নেই
             */

            console.log(
                "Share cancelled"
            );

        }

        return;

    }



    /* ==========================
       Copy Link
    ========================== */

    try {

        await navigator.clipboard.writeText(
            url
        );


        alert(
            "✅ নোটিশের লিংক কপি হয়েছে।"
        );

    }

    catch (error) {

        alert(
            "নোটিশের লিংক:\n\n" +
            url
        );

    }

}



/* ==========================
   Share Buttons
========================== */

if (shareNoticeBtn) {

    shareNoticeBtn.addEventListener(
        "click",
        shareNotice
    );

}


if (shareNoticeBtnBottom) {

    shareNoticeBtnBottom.addEventListener(
        "click",
        shareNotice
    );

}