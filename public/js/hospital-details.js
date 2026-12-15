import { db } from "./firebase.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


const hospitalDetails =
    document.getElementById("hospitalDetails");


const params =
    new URLSearchParams(window.location.search);


const hospitalId =
    params.get("id");


// ==========================
// Load Hospital
// ==========================

async function loadHospital() {

    if (!hospitalId) {

        showError(
            "❌ হাসপাতালের ID পাওয়া যায়নি"
        );

        return;

    }


    try {

        const docRef =
            doc(db, "hospitals", hospitalId);


        const docSnap =
            await getDoc(docRef);


        if (!docSnap.exists()) {

            showError(
                "❌ হাসপাতালের তথ্য পাওয়া যায়নি"
            );

            return;

        }


        const hospital =
            docSnap.data();


        const name =
            hospital.name ||
            "হাসপাতাল";


        const image =
            hospital.image ||
            "images/avatar.png";


        const type =
            hospital.type ||
            "হাসপাতাল";


        const address =
            hospital.address ||
            "-";


        const time =
            hospital.time ||
            "-";


        const phone =
            hospital.phone ||
            "";


        const description =
            hospital.description ||
            "কোনো তথ্য নেই";


        const map =
            hospital.map ||
            "";


        hospitalDetails.innerHTML = `

            <div class="details-card">


                <!-- Hospital Image -->

                <div class="details-image-box">

                    <img

                        src="${image}"

                        class="details-image"

                        alt="${name}"

                        onerror="
                            this.onerror=null;
                            this.src='images/avatar.png';
                        "

                    >

                </div>


                <div class="details-content">


                    <!-- Title -->

                    <h2 class="details-title">

                        ${name}

                    </h2>


                    <!-- Type -->

                    <div class="badge-center">

                        <div class="details-badge">

                            🏥 ${type}

                        </div>

                    </div>


                    <!-- Address -->

                    <div class="info-card">

                        <div class="info-icon">
                            📍
                        </div>

                        <div class="info-text">

                            <h4>
                                ঠিকানা
                            </h4>

                            <p>
                                ${address}
                            </p>

                        </div>

                    </div>


                    <!-- Time -->

                    <div class="info-card">

                        <div class="info-icon">
                            🕒
                        </div>

                        <div class="info-text">

                            <h4>
                                সেবার সময়
                            </h4>

                            <p>
                                ${time}
                            </p>

                        </div>

                    </div>


                    <!-- Phone -->

                    <div class="info-card">

                        <div class="info-icon">
                            📞
                        </div>

                        <div class="info-text">

                            <h4>
                                মোবাইল নম্বর
                            </h4>

                            <p>
                                ${phone || "-"}
                            </p>

                        </div>

                    </div>


                    <!-- Description -->

                    <div class="info-card description-card">

                        <div class="info-icon">
                            📝
                        </div>

                        <div class="info-text">

                            <h4>
                                বিস্তারিত
                            </h4>

                            <p>
                                ${description}
                            </p>

                        </div>

                    </div>


                    <!-- Buttons -->

                    <div class="button-group">


                        ${
                            phone
                            ? `

                            <a

                                href="tel:${phone}"

                                class="call-btn"

                            >

                                📞 কল করুন

                            </a>

                            `
                            : ""
                        }


                        ${
                            map
                            ? `

                            <button

                                class="map-btn"

                                onclick="openMap(${JSON.stringify(map)})"

                            >

                                📍 Google Map

                            </button>

                            `
                            : ""
                        }


                        <button

                            class="share-btn"

                            onclick="shareHospital(${JSON.stringify(name)})"

                        >

                            📤 শেয়ার

                        </button>


                    </div>


                </div>

            </div>

        `;


    } catch (error) {

        console.error(
            "Hospital details error:",
            error
        );


        showError(
            "❌ তথ্য লোড করতে সমস্যা হয়েছে"
        );

    }

}


// ==========================
// Error Message
// ==========================

function showError(message) {

    hospitalDetails.innerHTML = `

        <div class="hospital-details-error">

            <div>
                😔
            </div>

            <h2>
                ${message}
            </h2>

            <p>
                কিছুক্ষণ পর আবার চেষ্টা করুন।
            </p>

        </div>

    `;

}


// ==========================
// Open Google Map
// ==========================

function openMap(mapUrl) {

    if (!mapUrl) {

        alert(
            "Google Map লিংক পাওয়া যায়নি।"
        );

        return;

    }


    window.open(
        mapUrl,
        "_blank"
    );

}


window.openMap =
    openMap;


// ==========================
// Share Hospital
// ==========================

function shareHospital(name) {

    const shareData = {

        title: name,

        text:
            name +
            " - Smart Pekua",

        url:
            window.location.href

    };


    if (navigator.share) {

        navigator.share(
            shareData
        )
        .catch(
            err =>
                console.log(err)
        );

        return;

    }


    // Browser Share না থাকলে
    // Link Copy

    if (
        navigator.clipboard &&
        window.isSecureContext
    ) {

        navigator.clipboard
            .writeText(
                window.location.href
            )
            .then(() => {

                alert(
                    "হাসপাতালের লিংক কপি হয়েছে।"
                );

            })
            .catch(() => {

                fallbackCopy();

            });

    } else {

        fallbackCopy();

    }

}


function fallbackCopy() {

    prompt(
        "এই লিংকটি কপি করুন:",
        window.location.href
    );

}


window.shareHospital =
    shareHospital;


// ==========================
// Start
// ==========================

loadHospital();