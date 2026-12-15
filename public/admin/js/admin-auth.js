import { auth } from "./firebase.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";


// ======================================
// Admin Authentication Protection
// ======================================

let currentAdmin = null;

onAuthStateChanged(auth, (user) => {

  if (!user) {
    window.location.replace("login.html");
    return;
  }

  currentAdmin = user;

  console.log("Admin authenticated:", user.email);

});


// ======================================
// Get Current Admin
// ======================================

export function getCurrentAdmin() {
  return currentAdmin;
}


// ======================================
// Admin Logout
// ======================================

export async function adminLogout() {

  try {

    await signOut(auth);

    window.location.replace("login.html");

  } catch (error) {

    console.error("Admin Logout Error:", error);

    alert("Logout করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");

  }

}