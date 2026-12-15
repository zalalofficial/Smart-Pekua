// ==========================
// Smart Pekua
// Privacy Policy
// ==========================

// Page Loaded
document.addEventListener("DOMContentLoaded", () => {

    console.log("Privacy Policy Loaded");

});

// Accept Button
const acceptBtn = document.querySelector(".accept-btn");

if(acceptBtn){

    acceptBtn.addEventListener("click", () => {

        // ভবিষ্যতে Consent সংরক্ষণ করা যাবে
        localStorage.setItem("privacyAccepted","true");

        history.back();

    });

}

// Dark Mode Support
window.addEventListener("load",()=>{

    if(localStorage.getItem("theme")==="dark"){

        document.body.classList.add("dark-mode");

    }

});