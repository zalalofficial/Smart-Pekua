
import { auth } from "./firebase.js";

import {
  signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

const form = document.getElementById("loginForm");
const message = document.getElementById("loginMessage");

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  message.style.color = "#1976D2";
  message.textContent = "লগইন হচ্ছে...";

  try {
    await signInWithEmailAndPassword(auth, email, password);

    message.style.color = "#2E7D32";
    message.textContent = "Login সফল হয়েছে";

    // Only allow this fixed internal destination.
    const params = new URLSearchParams(window.location.search);
    const destination = params.get("next");

    const target = destination === "center"
      ? "center.html"
      : "dashboard.html";

    setTimeout(() => {
      window.location.replace(target);
    }, 500);

  } catch (error) {
    console.error("Admin login error:", error);

    const messages = {
      "auth/invalid-email": "Email সঠিক নয়",
      "auth/user-not-found": "Admin পাওয়া যায়নি",
      "auth/wrong-password": "Password ভুল",
      "auth/invalid-credential": "Email অথবা Password ভুল",
      "auth/too-many-requests": "অনেকবার চেষ্টা হয়েছে, পরে আবার চেষ্টা করুন"
    };

    message.style.color = "#D32F2F";
    message.textContent =
      messages[error.code] || "Login ব্যর্থ হয়েছে";
  }
});
