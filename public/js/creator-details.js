import { db } from "./firebase.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


const creatorDetails =
    document.getElementById("creatorDetails");


/* ==========================
   Get Creator ID
========================== */

const params =
    new URLSearchParams(window.location.search);

const creatorId =
    params.get("id");


/* ==========================
   Creator Image Path
========================== */

function getCreatorImage(image){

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
    return `images/content-creators/${image}`;

}


/* ==========================
   Load Creator
========================== */

async function loadCreator(){

    if(!creatorId){

        showError(
            "❌ Content Creator-এর ID পাওয়া যায়নি।"
        );

        return;

    }


    creatorDetails.innerHTML = `

        <div class="details-loading">

            ⏳ তথ্য লোড হচ্ছে...

        </div>

    `;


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

            showError(
                "😔 এই Content Creator-এর তথ্য পাওয়া যায়নি।"
            );

            return;

        }


        const creator = {

            id: creatorSnap.id,

            ...creatorSnap.data()

        };


        showCreator(creator);

    }

    catch(error){

        console.error(error);

        showError(
            "❌ তথ্য লোড করা যায়নি।"
        );

    }

}


/* ==========================
   Show Creator
========================== */

function showCreator(creator){

    const image =
        getCreatorImage(creator.image);


    creatorDetails.innerHTML = `

        <div class="creator-details-card">


            <!-- Creator Image -->

            <img
                src="${image}"
                alt="${creator.pageName || "Content Creator"}"
                class="creator-details-image"
                onerror="this.src='images/avatar.png'">


            <!-- Page / Channel Name -->

            <h1 class="creator-page-name">

                ${creator.pageName || "পেজ / চ্যানেলের নাম নেই"}

            </h1>


            <!-- Admin / Director -->

            ${
                creator.adminName
                ?
                `
                <div class="creator-admin-name">

                    👤 পরিচালক:
                    <strong>${creator.adminName}</strong>

                </div>
                `
                :
                ""
            }


            <!-- Category -->

            ${
                creator.category
                ?
                `
                <div class="creator-detail-item">

                    🎬

                    <span>

                        ${creator.category}

                    </span>

                </div>
                `
                :
                ""
            }


            <!-- Location -->

            ${
                creator.location
                ?
                `
                <div class="creator-detail-item">

                    📍

                    <span>

                        ${creator.location}

                    </span>

                </div>
                `
                :
                ""
            }


            <!-- Phone -->

            ${
                creator.phone
                ?
                `
                <div class="creator-detail-item">

                    📞

                    <span>

                        ${creator.phone}

                    </span>

                </div>
                `
                :
                ""
            }


            <!-- Social Buttons -->

            <div class="creator-detail-links">


                ${
                    creator.facebook
                    ?
                    `
                    <a
                        href="${creator.facebook}"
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
                    creator.youtube
                    ?
                    `
                    <a
                        href="${creator.youtube}"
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
                    creator.whatsapp
                    ?
                    `
                    <a
                        href="https://wa.me/${creator.whatsapp.replace(/\D/g, '')}"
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
                creator.description
                ?
                `
                <div class="creator-description">

                    <h2>📝 পরিচিতি</h2>

                    <p>

                        ${creator.description}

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

    creatorDetails.innerHTML = `

        <div class="details-error">

            ${message}

            <br><br>

            <a
                href="content-creators.html"
                class="back-to-creators">

                ← Content Creators-এ ফিরে যান

            </a>

        </div>

    `;

}


/* ==========================
   Start
========================== */

loadCreator();