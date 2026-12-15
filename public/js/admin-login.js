import { auth } from "./firebase.js";

import {

signInWithEmailAndPassword

} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

const form = document.getElementById("loginForm");

const message = document.getElementById("loginMessage");

form.addEventListener("submit", async (e) => {

e.preventDefault();

const email = document.getElementById("email").value.trim();

const password = document.getElementById("password").value;

message.style.color = "#1976D2";
message.textContent = "লগইন হচ্ছে...";

try{

await signInWithEmailAndPassword(auth,email,password);

message.style.color = "#2E7D32";
message.textContent = "✅ Login সফল হয়েছে";

setTimeout(()=>{

window.location.href="dashboard.html";

},700);

}catch(error){

console.log(error);

let text = "❌ Login ব্যর্থ হয়েছে";

switch(error.code){

case "auth/invalid-email":
text = "❌ Email সঠিক নয়";
break;

case "auth/user-not-found":
text = "❌ Admin পাওয়া যায়নি";
break;

case "auth/wrong-password":
text = "❌ Password ভুল";
break;

case "auth/invalid-credential":
text = "❌ Email অথবা Password ভুল";
break;

case "auth/too-many-requests":
text = "❌ অনেকবার চেষ্টা করা হয়েছে, পরে আবার চেষ্টা করুন";
break;

}

message.style.color = "#D32F2F";
message.textContent = text;

}

});