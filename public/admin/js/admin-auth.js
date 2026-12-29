// Admin পেজের login guard
import { auth, db } from "../../js/firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const toLogin = () => window.location.replace("login.html");

onAuthStateChanged(auth, async (user) => {
  if (!user) return toLogin();

  try {
    const snap = await getDoc(doc(db, "admins", user.uid));
    if (!snap.exists() || snap.data().role !== "admin") toLogin();
  } catch (error) {
    if (error.code === "permission-denied") toLogin();
    else console.error("Admin check:", error);
  }
});
