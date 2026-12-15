/* ==========================
   SMART PEKUA
   Admin Notice Management
========================== */

import { db } from "./firebase.js";

import {
    collection,
    getDocs,
    deleteDoc,
    doc,
    query,
    orderBy
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


/* ==========================
   Elements
========================== */

const noticeList =
    document.getElementById("noticeList");

const noticeSearch =
    document.getElementById("noticeSearch");

const noticeCount =
    document.getElementById("noticeCount");

const noResult =
    document.getElementById("noResult");


/* ==========================
   Data
========================== */

let notices = [];


/* ==========================
   Load Notices
========================== */

async function loadNotices(){

    noticeList.innerHTML = `
        <div class="loading-message">
            ⏳ নোটিশ লোড হচ্ছে...
        </div>
    `;

    noResult.style.display = "none";


    try{

        const noticeQuery = query(
            collection(db, "notices"),
            orderBy("createdAt", "desc")
        );


        const snapshot =
            await getDocs(noticeQuery);


        notices = [];


        snapshot.forEach((item) => {

            notices.push({

                id: item.id,

                ...item.data()

            });

        });


        showNotices(notices);


    }

    catch(error){

        console.error(
            "Notice loading error:",
            error
        );


        /*
           createdAt field না থাকলে
           fallback হিসেবে সাধারণ collection
           থেকে data নেওয়া হবে
        */

        try{

            const snapshot =
                await getDocs(
                    collection(db, "notices")
                );


            notices = [];


            snapshot.forEach((item) => {

                notices.push({

                    id: item.id,

                    ...item.data()

                });

            });


            showNotices(notices);


        }

        catch(secondError){

            console.error(
                secondError
            );


            noticeList.innerHTML = `
                <div class="loading-message">
                    ❌ নোটিশ লোড করা যায়নি।
                </div>
            `;

        }

    }

}


/* ==========================
   Show Notices
========================== */

function showNotices(list){

    noticeList.innerHTML = "";


    noticeCount.textContent =
        `মোট নোটিশ: ${list.length}`;


    if(list.length === 0){

        noResult.style.display = "block";

        return;

    }


    noResult.style.display = "none";


    list.forEach((notice) => {


        const title =
            escapeHTML(
                notice.title || "শিরোনাম নেই"
            );


        const category =
            escapeHTML(
                notice.category || "সাধারণ"
            );


        const description =
            escapeHTML(
                notice.description || ""
            );


        const date =
            formatDate(notice.date);


        let statusText = "📝 Draft";

        let statusClass = "draft";


        if(notice.status === "published"){

            statusText = "✅ প্রকাশিত";

            statusClass = "published";

        }


        const imageHTML =
            notice.image
            ?
            `
            <img
                src="${escapeAttribute(notice.image)}"
                class="notice-image"
                alt="${title}"
                onerror="this.style.display='none'">
            `
            :
            "";


        noticeList.innerHTML += `

        <div class="admin-notice-card">


            ${imageHTML}


            <div class="admin-notice-content">


                <div class="notice-card-top">

                    <span class="notice-category">
                        ${category}
                    </span>

                    <span class="notice-status ${statusClass}">
                        ${statusText}
                    </span>

                </div>


                <h3>
                    ${title}
                </h3>


                <div class="notice-date">
                    📅 ${date}
                </div>


                <p>
                    ${description}
                </p>


                <div class="notice-actions">


                    <a
                        href="edit-notice.html?id=${notice.id}"
                        class="edit-btn">

                        ✏️ Edit

                    </a>


                    <button
                        type="button"
                        class="delete-btn"
                        data-id="${notice.id}">

                        🗑️ Delete

                    </button>


                </div>


            </div>

        </div>

        `;

    });


    addDeleteEvents();

}


/* ==========================
   Delete Events
========================== */

function addDeleteEvents(){

    const deleteButtons =
        document.querySelectorAll(".delete-btn");


    deleteButtons.forEach((button) => {

        button.addEventListener(
            "click",
            async () => {

                const id =
                    button.dataset.id;


                if(!id){

                    return;

                }


                const confirmDelete =
                    confirm(
                        "এই নোটিশটি কি মুছে ফেলতে চান?"
                    );


                if(!confirmDelete){

                    return;

                }


                button.disabled = true;

                button.textContent =
                    "⏳ মুছে ফেলা হচ্ছে...";


                try{

                    await deleteDoc(
                        doc(
                            db,
                            "notices",
                            id
                        )
                    );


                    /*
                       Local list থেকেও
                       remove করা হচ্ছে
                    */

                    notices =
                        notices.filter(
                            notice =>
                                notice.id !== id
                        );


                    showNotices(
                        getFilteredNotices()
                    );


                }

                catch(error){

                    console.error(
                        "Delete error:",
                        error
                    );


                    alert(
                        "❌ নোটিশ মুছে ফেলা যায়নি।"
                    );


                    button.disabled = false;

                    button.textContent =
                        "🗑️ Delete";

                }

            }
        );

    });

}


/* ==========================
   Search
========================== */

noticeSearch.addEventListener(
    "input",
    () => {

        showNotices(
            getFilteredNotices()
        );

    }
);


/* ==========================
   Filter
========================== */

function getFilteredNotices(){

    const keyword =
        noticeSearch.value
        .trim()
        .toLowerCase();


    if(!keyword){

        return notices;

    }


    return notices.filter(
        notice => {

            const title =
                (
                    notice.title || ""
                )
                .toLowerCase();


            const category =
                (
                    notice.category || ""
                )
                .toLowerCase();


            const description =
                (
                    notice.description || ""
                )
                .toLowerCase();


            const date =
                (
                    notice.date || ""
                )
                .toLowerCase();


            return (

                title.includes(keyword) ||

                category.includes(keyword) ||

                description.includes(keyword) ||

                date.includes(keyword)

            );

        }
    );

}


/* ==========================
   Date Format
========================== */

function formatDate(dateString){

    if(!dateString){

        return "তারিখ নেই";

    }


    const parts =
        dateString.split("-");


    if(parts.length !== 3){

        return dateString;

    }


    return `${parts[2]}-${parts[1]}-${parts[0]}`;

}


/* ==========================
   Security Helpers
========================== */

function escapeHTML(value){

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


function escapeAttribute(value){

    return String(value)
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


/* ==========================
   Start
========================== */

loadNotices();