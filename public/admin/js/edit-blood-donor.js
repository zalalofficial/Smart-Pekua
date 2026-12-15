import { db } from "./firebase.js";

import {
  doc,
  getDoc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


// URL থেকে ID নেওয়া

const params =
  new URLSearchParams(window.location.search);

const donorId =
  params.get("id");


if (!donorId) {

  alert("❌ Donor ID পাওয়া যায়নি");

  window.location.href =
    "admin-blood-donors.html";

}


// Form Elements

const form =
  document.getElementById("editDonorForm");

const preview =
  document.getElementById("previewImage");

const nameInput =
  document.getElementById("name");

const bloodInput =
  document.getElementById("blood");

const ageInput =
  document.getElementById("age");

const addressInput =
  document.getElementById("address");

const phoneInput =
  document.getElementById("phone");

const genderInput =
  document.getElementById("gender");

const professionInput =
  document.getElementById("profession");

const imageInput =
  document.getElementById("image");

const lastDonateInput =
  document.getElementById("lastDonate");

const readyInput =
  document.getElementById("ready");

const extraInfoInput =
  document.getElementById("extraInfo");


// ছবি Preview

function updatePreview() {

  const imageName =
    imageInput.value.trim();

  if (imageName) {

    preview.src =
      "../images/blood-donors/" +
      imageName;

  } else {

    preview.src =
      "../images/avatar.png";

  }

}


imageInput.addEventListener(
  "keyup",
  updatePreview
);


imageInput.addEventListener(
  "change",
  updatePreview
);


// Donor Load

async function loadDonor() {

  try {

    const ref =
      doc(
        db,
        "blood_donors",
        donorId
      );

    const snap =
      await getDoc(ref);


    if (!snap.exists()) {

      alert("❌ Donor পাওয়া যায়নি");

      window.location.href =
        "admin-blood-donors.html";

      return;

    }


    const donor =
      snap.data();


    // Basic Information

    nameInput.value =
      donor.name || "";

    bloodInput.value =
      donor.blood || "";

    ageInput.value =
      donor.age || "";

    addressInput.value =
      donor.address || "";

    phoneInput.value =
      donor.phone || "";

    genderInput.value =
      donor.gender || "";

    professionInput.value =
      donor.profession || "";

    imageInput.value =
      donor.image || "";

    lastDonateInput.value =
      donor.lastDonate || "";

    readyInput.value =
      donor.ready || "";

    extraInfoInput.value =
      donor.extraInfo || "";


    // Image Preview

    updatePreview();


  } catch (error) {

    console.error(error);

    alert(
      "❌ তথ্য লোড করা যায়নি"
    );

  }

}


// Update Donor

form.addEventListener(
  "submit",
  async (e) => {

    e.preventDefault();


    try {

      await updateDoc(

        doc(
          db,
          "blood_donors",
          donorId
        ),

        {

          name:
            nameInput.value.trim(),

          blood:
            bloodInput.value,

          age:
            ageInput.value.trim(),

          address:
            addressInput.value.trim(),

          phone:
            phoneInput.value.trim(),

          gender:
            genderInput.value,

          profession:
            professionInput.value.trim(),

          image:
            imageInput.value.trim(),

          lastDonate:
            lastDonateInput.value,

          ready:
            readyInput.value,

          extraInfo:
            extraInfoInput.value.trim()

        }

      );


      alert(
        "✅ সফলভাবে Update হয়েছে"
      );


      window.location.href =
        "admin-blood-donors.html";


    } catch (error) {

      console.error(error);

      alert(
        "❌ Update ব্যর্থ হয়েছে\n\n" +
        error.message
      );

    }

  }
);


// Start

loadDonor();