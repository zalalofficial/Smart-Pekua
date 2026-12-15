import { db } from "./firebase.js";

import {
    collection,
    getDocs,
    deleteDoc,
    doc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


const creatorList = document.getElementById("creatorList");
const searchInput = document.getElementById("searchInput");

let creators = [];


/* ==========================
   Load Creators
========================== */

async function loadCreators(){

    creatorList.innerHTML = `
        <div class="empty-box">
            ⏳ Content Creator তথ্য লোড হচ্ছে...
        </div>
    `;

    try{

        const snapshot = await getDocs(
            collection(db, "content_creators")
        );

        creators = [];

        snapshot.forEach(item => {

            creators.push({

                id: item.id,

                ...item.data()

            });

        });

        displayCreators(creators);

    }

    catch(error){

        console.error(error);

        creatorList.innerHTML = `
            <div class="empty-box">
                ❌ তথ্য লোড করা যায়নি
                <br><br>
                ${error.message}
            </div>
        `;

    }

}


/* ==========================
   Display Creators
========================== */

function displayCreators(list){

    creatorList.innerHTML = "";


    if(list.length === 0){

        creatorList.innerHTML = `
            <div class="empty-box">
                😔 কোনো Content Creator পাওয়া যায়নি।
            </div>
        `;

        return;

    }


    list.forEach(creator => {

        const image =
            creator.image ||
            "../images/avatar.png";


        const card = document.createElement("div");

        card.className = "creator-card";


        card.innerHTML = `

            <!-- Creator Image -->

            <img
                src="${image}"
                alt="${creator.pageName || "Content Creator"}"
                class="creator-image"
                onerror="this.src='../images/avatar.png'">


            <!-- Creator Information -->

            <div class="creator-info">

                <h3 class="creator-name">
                    ${creator.pageName || "পেজ / চ্যানেলের নাম নেই"}
                </h3>


                ${
                    creator.adminName
                    ?
                    `
                    <div class="creator-category">
                        👤 পরিচালক: ${creator.adminName}
                    </div>
                    `
                    :
                    ""
                }


                ${
                    creator.category
                    ?
                    `
                    <div class="creator-meta">
                        🎬 ${creator.category}
                    </div>
                    `
                    :
                    ""
                }


                ${
                    creator.location
                    ?
                    `
                    <div class="creator-meta">
                        📍 ${creator.location}
                    </div>
                    `
                    :
                    ""
                }


                ${
                    creator.phone
                    ?
                    `
                    <div class="creator-meta">
                        📞 ${creator.phone}
                    </div>
                    `
                    :
                    ""
                }


                <!-- Social Links -->

                <div class="creator-social">

                    ${
                        creator.facebook
                        ?
                        `
                        <a
                            href="${creator.facebook}"
                            target="_blank"
                            rel="noopener"
                            class="social-badge facebook">

                            Facebook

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
                            class="social-badge youtube">

                            YouTube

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
                            class="social-badge whatsapp">

                            WhatsApp

                        </a>
                        `
                        :
                        ""
                    }

                </div>

            </div>


            <!-- Actions -->

            <div class="card-actions">

                <a
                    href="edit-content-creator.html?id=${creator.id}"
                    class="edit-btn">

                    ✏️ Edit

                </a>


                <button
                    type="button"
                    class="delete-btn"
                    data-id="${creator.id}">

                    🗑️ Delete

                </button>

            </div>

        `;


        creatorList.appendChild(card);

    });


    /* ==========================
       Delete Buttons
    ========================== */

    document
        .querySelectorAll(".delete-btn")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    deleteCreator(
                        button.dataset.id
                    );

                }
            );

        });

}


/* ==========================
   Delete Creator
========================== */

async function deleteCreator(id){

    const creator =
        creators.find(item => item.id === id);


    if(!creator){

        return;

    }


    const confirmDelete = confirm(

        `আপনি কি "${creator.pageName || "এই পেজ / চ্যানেল"}" মুছে ফেলতে চান?`

    );


    if(!confirmDelete){

        return;

    }


    try{

        await deleteDoc(
            doc(db, "content_creators", id)
        );


        alert(
            "✅ Content Creator সফলভাবে মুছে ফেলা হয়েছে"
        );


        await loadCreators();

    }

    catch(error){

        console.error(error);

        alert(
            "❌ Creator মুছে ফেলা যায়নি\n\n" +
            error.message
        );

    }

}


/* ==========================
   Search
========================== */

searchInput.addEventListener("input", () => {

    const keyword =
        searchInput.value
        .trim()
        .toLowerCase();


    if(!keyword){

        displayCreators(creators);

        return;

    }


    const filtered =
        creators.filter(creator => {

            const pageName =
                (creator.pageName || "")
                .toLowerCase();

            const adminName =
                (creator.adminName || "")
                .toLowerCase();

            const category =
                (creator.category || "")
                .toLowerCase();

            const location =
                (creator.location || "")
                .toLowerCase();

            const phone =
                (creator.phone || "")
                .toLowerCase();


            return (

                pageName.includes(keyword) ||

                adminName.includes(keyword) ||

                category.includes(keyword) ||

                location.includes(keyword) ||

                phone.includes(keyword)

            );

        });


    displayCreators(filtered);

});


/* ==========================
   Start
========================== */

loadCreators();