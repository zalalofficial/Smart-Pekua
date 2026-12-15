// =========================================
// SMART PEKUA
// Ambulance Details
// =========================================

import { db } from "./firebase.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


// =========================================
// Elements
// =========================================

const ambulanceImage =
    document.getElementById("ambulanceImage");

const ownerImage =
    document.getElementById("ownerImage");

const ambulanceName =
    document.getElementById("ambulanceName");

const ambulanceType =
    document.getElementById("ambulanceType");

const ambulanceAddress =
    document.getElementById("ambulanceAddress");

const ambulanceTime =
    document.getElementById("ambulanceTime");

const ambulancePhone =
    document.getElementById("ambulancePhone");

const callBtn =
    document.getElementById("callBtn");

const mapBtn =
    document.getElementById("mapBtn");


// =========================================
// Get Ambulance ID
// =========================================

const params =
    new URLSearchParams(
        window.location.search
    );

const ambulanceId =
    params.get("id");


// =========================================
// Load Ambulance
// =========================================

async function loadAmbulanceDetails() {

    if (!ambulanceId) {

        showError(
            "অ্যাম্বুলেন্সের তথ্য পাওয়া যায়নি।"
        );

        return;
    }


    try {

        const ambulanceRef =
            doc(
                db,
                "ambulances",
                ambulanceId
            );


        const snapshot =
            await getDoc(
                ambulanceRef
            );


        if (!snapshot.exists()) {

            showError(
                "এই অ্যাম্বুলেন্সের তথ্য পাওয়া যায়নি।"
            );

            return;
        }


        const ambulance =
            snapshot.data();


        // =====================================
        // Inactive Ambulance
        // =====================================

        const status =
            String(
                ambulance.status ||
                "Active"
            )
            .trim()
            .toLowerCase();


        if (status !== "active") {

            showError(
                "এই অ্যাম্বুলেন্সটি বর্তমানে সক্রিয় নয়।"
            );

            return;
        }


        // =====================================
        // Ambulance Image
        // =====================================

        if (ambulanceImage) {

            const image =
                ambulance.ambulanceImage ||
                "images/avatar.png";


            ambulanceImage.src =
                getImagePath(image);


            ambulanceImage.onerror =
                function () {

                    this.src =
                        "images/avatar.png";

                };

        }


        // =====================================
        // Owner Image
        // =====================================

        if (ownerImage) {

            const image =
                ambulance.ownerImage ||
                "images/avatar.png";


            ownerImage.src =
                getImagePath(image);


            ownerImage.onerror =
                function () {

                    this.src =
                        "images/avatar.png";

                };

        }


        // =====================================
        // Text Information
        // =====================================

        if (ambulanceName) {

            ambulanceName.textContent =
                ambulance.name ||
                "অ্যাম্বুলেন্স";

        }


        if (ambulanceType) {

            ambulanceType.textContent =
                ambulance.type ||
                "অ্যাম্বুলেন্স";

        }


        if (ambulanceAddress) {

            ambulanceAddress.textContent =
                ambulance.address ||
                "ঠিকানা পাওয়া যায়নি";

        }


        if (ambulanceTime) {

            ambulanceTime.textContent =
                ambulance.time ||
                "সময় উল্লেখ নেই";

        }


        if (ambulancePhone) {

            ambulancePhone.textContent =
                ambulance.phone ||
                "নম্বর পাওয়া যায়নি";

        }


        // =====================================
        // Call Button
        // =====================================

        if (callBtn) {

            if (ambulance.phone) {

                callBtn.href =
                    "tel:" +
                    ambulance.phone;

                callBtn.style.display =
                    "inline-flex";

            } else {

                callBtn.style.display =
                    "none";

            }

        }


        // =====================================
        // Map Button
        // =====================================

        if (mapBtn) {

            if (ambulance.map) {

                mapBtn.href =
                    ambulance.map;

                mapBtn.target =
                    "_blank";

                mapBtn.rel =
                    "noopener noreferrer";

                mapBtn.style.display =
                    "inline-flex";

            } else {

                mapBtn.style.display =
                    "none";

            }

        }

    } catch (error) {

        console.error(
            "Ambulance Details Error:",
            error
        );


        showError(
            "অ্যাম্বুলেন্সের তথ্য লোড করা যায়নি।"
        );

    }

}


// =========================================
// Image Path
// =========================================

function getImagePath(image) {

    if (!image) {

        return "images/avatar.png";

    }


    // যদি সম্পূর্ণ URL হয়

    if (
        image.startsWith("http://") ||
        image.startsWith("https://")
    ) {

        return image;

    }


    // images/ দিয়ে শুরু হলে সরাসরি ব্যবহার

    if (
        image.startsWith("images/")
    ) {

        return image;

    }


    // শুধু filename হলে
    // images/ambulances/ থেকে নেবে

    return "images/ambulances/" + image;

}


// =========================================
// Error
// =========================================

function showError(message) {

    if (ambulanceName) {

        ambulanceName.textContent =
            message;

    }


    if (ambulanceType) {

        ambulanceType.textContent =
            "";

    }


    if (ambulanceAddress) {

        ambulanceAddress.textContent =
            "";

    }


    if (ambulanceTime) {

        ambulanceTime.textContent =
            "";

    }


    if (ambulancePhone) {

        ambulancePhone.textContent =
            "";

    }


    if (callBtn) {

        callBtn.style.display =
            "none";

    }


    if (mapBtn) {

        mapBtn.style.display =
            "none";

    }

}


// =========================================
// Start
// =========================================

loadAmbulanceDetails();