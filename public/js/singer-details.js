import { db } from "./firebase.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


const singerDetails =
    document.getElementById("creatorDetails");


/* ==========================
   Get Singer ID
========================== */

const params =
    new URLSearchParams(window.location.search);

const singerId =
    params.get("id");


/* ==========================
   Singer Image Path
========================== */

function getSingerImage(image){

    if(!image){

        return "images/avatar.png";

    }

    image = image.trim();


    // যদি আগে থেকেই পুরো path দেওয়া থাকে
    if(
        image.startsWith("images/") ||
        image.startsWith("./images/") ||
        image.startsWith("../images/")
    ){

        return image;

    }


    // শুধু ছবির নাম হলে
    return `images/local-singers/${image}`;

}


/* ==========================
   Load Singers
========================== */

async function loadSinger(){

    if(!singerId){

        showError(
            "❌ আঞ্চলিক শিল্পীcreatorDetailsর ID পাওয়া যায়নি।"
        );

        return;

    }


    singerDetails.innerHTML = `

        <div class="details-loading">

            ⏳ তথ্য লোড হচ্ছে...

        </div>

    `;


    try{

        const singerRef =
            doc(
                db,
                "local_singers",
                singerId
            );


        const singerSnap =
            await getDoc(singerRef);


        if(!singerSnap.exists()){

            showError(
                "😔 এই আঞ্চলিক শিল্পীর তথ্য পাওয়া যায়নি।"
            );

            return;

        }


        const singer = {

            id: singerSnap.id,

            ...singerSnap.data()

        };


        showsinger(singer);

    }

    catch(error){

        console.error(error);

        showError(
            "❌ তথ্য লোড করা যায়নি।"
        );

    }

}


/* ==========================
   Show Singer
========================== */

function showSinger(creator){

    const image =
        getSingerImage(singer.image);


    singerDetails.innerHTML = `

        <div class="singer-details-card">


            <!-- Singer Image -->

            <img
                src="${image}"
                alt="${singer.pageName || "local singer"}"
                class="singer-details-image"
                onerror="this.src='images/avatar.png'">


            <!-- Page / Channel Name -->

            <h1 class="singer-page-name">

                ${singer.pageName || "পেজ / চ্যানেলের নাম নেই"}

            </h1>


            <!-- Admin / Director -->

            ${
                singer.adminName
                ?
                `
                <div class="singer-admin-name">

                    👤 পরিচালক:
                    <strong>${singer.adminName}</strong>

                </div>
                `
                :
                ""
            }


            <!-- Category -->

            ${
                singer.category
                ?
                `
                <div class="singer-detail-item">

                    🎬

                    <span>

                        ${singer.category}

                    </span>

                </div>
                `
                :
                ""
            }


            <!-- Location -->

            ${
                singer.location
                ?
                `
                <div class="singer-detail-item">

                    📍

                    <span>

                        ${singer.location}

                    </span>

                </div>
                `
                :
                ""
            }


            <!-- Phone -->

            ${
                singer.phone
                ?
                `
                <div class="creator-detail-item">

                    📞

                    <span>

                        ${singer.phone}

                    </span>

                </div>
                `
                :
                ""
            }


            <!-- Social Buttons -->

            <div class="singer-detail-links">


                ${
                    singer.facebook
                    ?
                    `
                    <a
                        href="${singer.facebook}"
                        target="_blank"
                        rel="noopener"
                        class="detail-social facebook">

                        📘 Facebook

                    </a>
                    `
                    :
                    ""
                }


                ${
                    singer.youtube
                    ?
                    `
                    <a
                        href="${singer.youtube}"
                        target="_blank"
                        rel="noopener"
                        class="detail-social youtube">

                        ▶️ YouTube

                    </a>
                    `
                    :
                    ""
                }


                ${
                    singer.whatsapp
                    ?
                    `
                    <a
                        href="https://wa.me/${singer.whatsapp.replace(/\D/g, '')}"
                        target="_blank"
                        rel="noopener"
                        class="detail-social whatsapp">

                        💬 WhatsApp

                    </a>
                    `
                    :
                    ""
                }


            </div>


            <!-- Description -->

            ${
                singer.description
                ?
                `
                <div class="singer-description">

                    <h2>📝 পরিচিতি</h2>

                    <p>

                        ${singer.description}

                    </p>

                </div>
                `
                :
                ""
            }


        </div>

    `;

}


/* ==========================
   Error
========================== */

function showError(message){

    singerDet.innerHTML = `

        <div class="details-error">

            ${message}

            <br><br>

            <a
                href="regional-singers.html"
                class="back-to-creators">

                ← আঞ্চলিক শিল্পী-এ ফিরে যান

            </a>

        </div>

    `;

}


/* ==========================
   Start
========================== */

loadSinger();