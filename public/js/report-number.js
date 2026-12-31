// "ভুল নাম্বার" রিপোর্ট: admin-এর Submissions পেজে জমা হয়
import { db } from "./firebase.js";
import { collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const button = document.createElement("button");
button.type = "button";
button.textContent = "⚠️ ভুল নাম্বার?";
button.style.cssText = "position:fixed;left:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:999;min-height:44px;padding:0 14px;border:1px solid #f59e0b;border-radius:22px;background:#fffbeb;color:#92400e;font:inherit;font-size:13px;";

button.addEventListener("click", async () => {
    const message = prompt("কোন নাম্বারটি ভুল? সঠিক নাম্বার জানা থাকলে সেটাও লিখুন।");
    if (!message || !message.trim()) return;
    button.disabled = true;
    const heading = document.querySelector("main h2, h2, h1");
    try {
        if (!navigator.onLine) throw new Error("offline");
        await addDoc(collection(db, "submissions"), {
            title: "ভুল নাম্বার: " + (heading ? heading.textContent.trim() : document.title),
            category: "ভুল নাম্বার রিপোর্ট",
            message: message.trim().slice(0, 500),
            page: location.pathname + location.search,
            status: "Pending",
            createdAt: serverTimestamp()
        });
        alert("ধন্যবাদ, রিপোর্টটি পাঠানো হয়েছে।");
    } catch (error) {
        console.error("Report error:", error);
        alert("রিপোর্ট পাঠানো যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।");
    } finally {
        button.disabled = false;
    }
});

document.body.appendChild(button);
