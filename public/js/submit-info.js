import { db } from "./firebase.js";

import {
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const form = document.getElementById("infoForm");

form.addEventListener("submit", async (e) => {

  e.preventDefault();

  const data = {
    name: document.getElementById("name").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    category: document.getElementById("category").value,
    location: document.getElementById("location").value.trim(),
    details: document.getElementById("details").value.trim(),
    createdAt: serverTimestamp()
  };

  try {

    await addDoc(collection(db, "submissions"), data);

    showToast("✅ তথ্য সফলভাবে জমা হয়েছে।");

    form.reset();

  } catch (error) {

    console.error(error);

    showToast("❌ তথ্য সংরক্ষণ করা যায়নি।");

  }

});

function showToast(message) {

  let toast = document.getElementById("toast");

  if (!toast) {

    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    document.body.appendChild(toast);

  }

  toast.innerHTML = message;

  toast.classList.add("show");

  setTimeout(() => {

    toast.classList.remove("show");

  }, 3000);

}