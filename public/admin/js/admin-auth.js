// Shared Admin Guard — fail closed on every verification failure.
import { auth, db } from "../../js/firebase.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

// Prevent protected page content from flashing before authorization completes.
document.documentElement.style.visibility = "hidden";

const toLogin = () => window.location.replace("login.html");

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    toLogin();
    return;
  }

  try {
    const snapshot = await getDoc(doc(db, "admins", user.uid));

    if (!snapshot.exists() || snapshot.data()?.role !== "admin") {
      await signOut(auth);
      toLogin();
      return;
    }

    document.documentElement.style.visibility = "visible";
  } catch (error) {
    console.error("Admin verification failed:", error);

    try {
      await signOut(auth);
    } catch (signOutError) {
      console.error("Unable to clear unauthorized session:", signOutError);
    }

    toLogin();
  }
});
