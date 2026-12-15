/* ==========================
   SMART PEKUA
   Notice System
========================== */

import { db } from "./firebase.js";

import {
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


/* ==========================
   Elements
========================== */

const latestNotices =
    document.getElementById("latestNotices");

const noticesList =
    document.getElementById("noticesList");

const noticeSearch =
    document.getElementById("noticeSearch");

const noticeCount =
    document.getElementById("noticeCount");

const noNotices =
    document.getElementById("noNotices");


/* ==========================
   Data
========================== */

let notices = [];


/* ==========================
   Load Notices
========================== */

async function loadNotices() {

    /* Home loading */

    if (latestNotices) {

        latestNotices.innerHTML = `
            <div class="notice-loading">
                ⏳ নোটিশ লোড হচ্ছে...
            </div>
        `;

    }


    /* Notices page loading */

    if (noticesList) {

        noticesList.innerHTML = `
            <div class="notices-loading">
                ⏳ নোটিশ লোড হচ্ছে...
            </div>
        `;

        if (noNotices) {
            noNotices.style.display = "none";
        }

    }


    try {

        /* ==========================
           Get All Notices
        ========================== */

        const snapshot = await getDocs(
            collection(db, "notices")
        );


        notices = [];


        snapshot.forEach((item) => {

            const data = item.data();


            /*
             * শুধু Published নোটিশ
             */

            if (
                String(data.status || "")
                    .toLowerCase()
                    .trim()
                === "published"
            ) {

                notices.push({

                    id: item.id,

                    ...data

                });

            }

        });


        /* ==========================
           Sort Notices
        ========================== */

        notices.sort((a, b) => {

            /*
             * প্রথমে createdAt দিয়ে
             * নতুন নোটিশ আগে
             */

            if (
                a.createdAt &&
                b.createdAt
            ) {

                const timeA =
                    getTimestamp(a.createdAt);

                const timeB =
                    getTimestamp(b.createdAt);


                return timeB - timeA;

            }


            /*
             * createdAt না থাকলে
             * date দিয়ে sort
             */

            const dateA =
                String(a.date || "");

            const dateB =
                String(b.date || "");


            return dateB.localeCompare(
                dateA
            );

        });


        /* ==========================
           Home Page
        ========================== */

        if (latestNotices) {

            showLatestNotices();

        }


        /* ==========================
           All Notices Page
        ========================== */

        if (noticesList) {

            showNotices(notices);

        }

    }


    catch (error) {

        console.error(
            "❌ Notice loading error:",
            error
        );


        /* Home error */

        if (latestNotices) {

            latestNotices.innerHTML = `
                <div class="notice-error">
                    ⚠️ নোটিশ লোড করা যায়নি।
                </div>
            `;

        }


        /* Notices page error */

        if (noticesList) {

            noticesList.innerHTML = `
                <div class="notices-error">
                    ⚠️ নোটিশ লোড করা যায়নি।
                </div>
            `;

        }

    }

}


/* ==========================
   Timestamp Helper
========================== */

function getTimestamp(value) {

    try {

        if (
            value &&
            typeof value.toMillis === "function"
        ) {

            return value.toMillis();

        }


        if (
            value &&
            typeof value.seconds === "number"
        ) {

            return value.seconds * 1000;

        }


        const date =
            new Date(value);

        const time =
            date.getTime();


        return isNaN(time)
            ? 0
            : time;

    }

    catch (error) {

        return 0;

    }

}


/* ==========================
   Home Page Notices
========================== */

function showLatestNotices() {

    if (!latestNotices) {
        return;
    }


    /* No notices */

    if (notices.length === 0) {

        latestNotices.innerHTML = `

            <div class="notice-empty">
                📢 বর্তমানে কোনো নোটিশ নেই।
            </div>

        `;

        return;

    }


    /*
     * সর্বশেষ ৩টি নোটিশ
     */

    const latest =
        notices.slice(0, 3);


    latestNotices.innerHTML = "";


    latest.forEach((notice) => {

        const title =
            escapeHTML(
                notice.title ||
                "নোটিশ"
            );


        const description =
            escapeHTML(
                notice.description ||
                ""
            );


        const category =
            escapeHTML(
                notice.category ||
                "সাধারণ"
            );


        const date =
            formatDate(
                notice.date
            );


        latestNotices.innerHTML += `

            <a
                href="notice-details.html?id=${encodeURIComponent(notice.id)}"
                class="latest-notice-card"
            >

                <div class="latest-notice-icon">
                    📌
                </div>


                <div class="latest-notice-content">

                    <div class="latest-notice-top">

                        <span class="latest-notice-category">
                            ${category}
                        </span>

                        ${
                            date
                            ?
                            `
                            <span class="latest-notice-date">
                                ${date}
                            </span>
                            `
                            :
                            ""
                        }

                    </div>


                    <h3>
                        ${title}
                    </h3>


                    ${
                        description
                        ?
                        `
                        <p>
                            ${description}
                        </p>
                        `
                        :
                        ""
                    }

                </div>


                <div class="latest-notice-arrow">
                    ›
                </div>

            </a>

        `;

    });

}


/* ==========================
   All Notices
========================== */

function showNotices(list) {

    if (!noticesList) {
        return;
    }


    noticesList.innerHTML = "";


    /* Count */

    if (noticeCount) {

        noticeCount.textContent =
            `মোট নোটিশ: ${list.length}`;

    }


    /* No notices */

    if (list.length === 0) {

        if (noNotices) {

            noNotices.style.display =
                "block";

        }

        return;

    }


    if (noNotices) {

        noNotices.style.display =
            "none";

    }


    list.forEach((notice) => {

        const title =
            escapeHTML(
                notice.title ||
                "নোটিশ"
            );


        const description =
            escapeHTML(
                notice.description ||
                ""
            );


        const category =
            escapeHTML(
                notice.category ||
                "সাধারণ"
            );


        const date =
            formatDate(
                notice.date
            );


        noticesList.innerHTML += `

            <a
                href="notice-details.html?id=${encodeURIComponent(notice.id)}"
                class="notice-list-card"
            >

                <div class="notice-list-icon">
                    📌
                </div>


                <div class="notice-list-content">

                    <div class="notice-list-top">

                        <span class="notice-list-category">
                            ${category}
                        </span>


                        ${
                            date
                            ?
                            `
                            <span class="notice-list-date">
                                📅 ${date}
                            </span>
                            `
                            :
                            ""
                        }

                    </div>


                    <h3>
                        ${title}
                    </h3>


                    ${
                        description
                        ?
                        `
                        <p>
                            ${description}
                        </p>
                        `
                        :
                        ""
                    }


                    <span class="notice-read-more">
                        বিস্তারিত দেখুন →
                    </span>

                </div>

            </a>

        `;

    });

}


/* ==========================
   Search
========================== */

if (noticeSearch) {

    noticeSearch.addEventListener(
        "input",
        () => {

            const keyword =
                noticeSearch.value
                    .trim()
                    .toLowerCase();


            if (!keyword) {

                showNotices(notices);

                return;

            }


            const filtered =
                notices.filter((notice) => {

                    const title =
                        String(
                            notice.title ||
                            ""
                        ).toLowerCase();


                    const category =
                        String(
                            notice.category ||
                            ""
                        ).toLowerCase();


                    const description =
                        String(
                            notice.description ||
                            ""
                        ).toLowerCase();


                    const date =
                        String(
                            notice.date ||
                            ""
                        ).toLowerCase();


                    return (

                        title.includes(keyword) ||

                        category.includes(keyword) ||

                        description.includes(keyword) ||

                        date.includes(keyword)

                    );

                });


            showNotices(filtered);

        }
    );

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
   Security
========================== */

function escapeHTML(value) {

    return String(value)

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );

}


/* ==========================
   Start
========================== */

console.log("🔥 notices.js started");
console.log("🔥 Firebase db:", db);

loadNotices();