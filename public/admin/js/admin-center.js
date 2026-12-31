
import { auth, db } from "../../js/firebase.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

import {
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const emailElement = document.getElementById("adminEmail");
const logoutBtn = document.getElementById("logoutBtn");

let redirecting = false;

function goToLogin() {
  if (redirecting) return;

  redirecting = true;
  window.location.replace("login.html");
}

async function denyAccess() {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Admin sign-out error:", error);
  }

  goToLogin();
}

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    goToLogin();
    return;
  }

  try {
    const adminRef = doc(db, "admins", user.uid);
    const adminSnapshot = await getDoc(adminRef);

    if (
      !adminSnapshot.exists() ||
      adminSnapshot.data()?.role !== "admin"
    ) {
      await denyAccess();
      return;
    }

    // Only reveal the page after successful verification.
    emailElement.textContent = user.email || "Verified Admin";

    document.body.classList.remove("auth-pending");

  } catch (error) {
    console.error("Admin verification failed:", error);

    // Fail closed: never display the panel after a failed check.
    await denyAccess();
  }
});

logoutBtn?.addEventListener("click", async () => {
  const confirmed = confirm("আপনি কি লগআউট করতে চান?");

  if (!confirmed) return;

  try {
    await signOut(auth);
    window.location.replace("login.html");
  } catch (error) {
    console.error("Logout error:", error);
    alert("লগআউট করা যায়নি। আবার চেষ্টা করুন।");
  }
});
