import { db } from "./firebase.js";

import {
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


const form = document.getElementById("donorForm");


form.addEventListener("submit", async (e) => {

  e.preventDefault();


  const donor = {

    name:
      document.getElementById("name").value.trim(),

    blood:
      document.getElementById("blood").value,

    age:
      document.getElementById("age").value.trim(),

    address:
      document.getElementById("address").value.trim(),

    phone:
      document.getElementById("phone").value.trim(),

    gender:
      document.getElementById("gender").value,

    profession:
      document.getElementById("profession").value.trim(),

    image:
      document.getElementById("image").value.trim(),

    lastDonate:
      document.getElementById("lastDonate").value,

    ready:
      document.getElementById("ready").value,

    extraInfo:
      document.getElementById("extraInfo").value.trim(),

    createdAt:
      serverTimestamp()

  };


  try {

    await addDoc(
      collection(db, "blood_donors"),
      donor
    );


    alert(
      "✅ নতুন রক্তদাতা সফলভাবে যোগ হয়েছে"
    );


    form.reset();


    window.location.href =
      "admin-blood-donors.html";


  } catch (error) {

    console.error(error);


    alert(
      "❌ তথ্য সংরক্ষণ করা যায়নি\n\n" +
      error.message
    );

  }

});