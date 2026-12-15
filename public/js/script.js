// ===== Smart Pekua Smooth Slider =====

const sliderTrack = document.querySelector(".slider-track");
const slides = document.querySelectorAll(".slide");
const dots = document.querySelectorAll(".dot");

if (sliderTrack && slides.length > 0) {

    let current = 0;
    let autoSlide;

function updateSlider() {

    sliderTrack.style.transform =
        `translateX(-${current * 100}%)`;


    // Active dot
    dots.forEach(dot =>
        dot.classList.remove("active-dot")
    );

    if (dots[current]) {
        dots[current].classList.add("active-dot");
    }


    // Active slide animation
    slides.forEach(slide =>
        slide.classList.remove("active-slide")
    );

    if (slides[current]) {

        // Animation restart করার জন্য
        void slides[current].offsetWidth;

        slides[current].classList.add("active-slide");

    }

}

    function nextSlide() {

        current++;

        if (current >= slides.length) current = 0;

        updateSlider();

    }

    function prevSlide() {

        current--;

        if (current < 0) current = slides.length - 1;

        updateSlider();

    }

    function startAuto() {

        stopAuto();

        autoSlide = setInterval(nextSlide, 3000);

    }

    function stopAuto() {

        clearInterval(autoSlide);

    }

    // Auto Slide
    startAuto();

    // Dot Click
    dots.forEach((dot, index) => {

        dot.addEventListener("click", () => {

            current = index;

            updateSlider();

            startAuto();

        });

    });

    // ===== Smooth Swipe =====

    let startX = 0;
    let currentTranslate = 0;
    let isDragging = false;

    sliderTrack.addEventListener("touchstart", e => {

        stopAuto();

        startX = e.touches[0].clientX;

        isDragging = true;

        sliderTrack.style.transition = "none";

    });

    sliderTrack.addEventListener("touchmove", e => {

        if (!isDragging) return;

        const moveX = e.touches[0].clientX;

        const diff = moveX - startX;

        currentTranslate = -current * sliderTrack.offsetWidth + diff;

        sliderTrack.style.transform =
            `translateX(${currentTranslate}px)`;

    });

    sliderTrack.addEventListener("touchend", e => {

        if (!isDragging) return;

        isDragging = false;

        sliderTrack.style.transition = "transform .4s ease";

        const endX = e.changedTouches[0].clientX;

        const diff = endX - startX;

        if (diff < -60) {

            nextSlide();

        } else if (diff > 60) {

            prevSlide();

        } else {

            updateSlider();

        }

        startAuto();

    });

}


// =========================================
// SMART PEKUA - SMART LIVE SEARCH
// =========================================

console.log("Smart Live Search Loaded");

const searchInput = document.getElementById("searchService");
const noResult = document.getElementById("noResult");


// Search keywords / aliases
const searchAliases = {

    "উপজেলা": [
        "upazila",
        "upazila office",
        "pekuaupazila"
    ],

    "ইউনিয়ন পরিষদ": [
        "union",
        "union parishad",
        "union porishod"
    ],

    "হাসপাতাল": [
        "hospital",
        "hospitals",
        "clinic",
        "medical"
    ],

    "ডাক্তার": [
        "doctor",
        "doctors",
        "physician"
    ],

    "অ্যাম্বুলেন্স": [
        "ambulance",
        "ambulances"
    ],

    "রক্তদাতা": [
        "blood",
        "blood donor",
        "donor",
        "রক্ত",
        "রক্তদান"
    ],

    "থানা পুলিশ": [
        "police",
        "thana",
        "police station"
    ],

    "ফায়ার সার্ভিস": [
        "fire",
        "fire service"
    ],

    "আইনজীবী": [
        "lawyer",
        "advocate",
        "legal"
    ],

    "কন্টেন্ট ক্রিয়েটর": [
        "content creator",
        "creator",
        "youtube",
        "video creator"
    ],

    "পরীক্ষার ফলাফল": [
        "result",
        "results",
        "exam",
        "exam result"
    ],

    "সাংবাদিক": [
        "journalist",
        "journalists",
        "press",
        "news reporter"
    ],

    "শিক্ষা প্রতিষ্ঠান": [
        "school",
        "college",
        "education",
        "educational institution"
    ],

    "পল্লী বিদ্যুৎ": [
        "electricity",
        "rural electricity",
        "palli bidyut"
    ],

    "হোটেল": [
        "hotel",
        "hotels"
    ],

    "বাস কাউন্টার": [
        "bus",
        "bus counter",
        "bus ticket"
    ],

    "খবর": [
        "news",
        "latest news"
    ],

    "দর্শনীয় স্থান": [
        "tourist",
        "tourist spot",
        "tourist place",
        "travel"
    ],

    "অভিযোগ": [
        "complaint",
        "complain"
    ],

    "জরুরি নম্বর": [
        "emergency",
        "emergency number",
        "hotline"
    ],

    "আমাদের সম্পর্কে": [
        "about",
        "about us",
        "smart pekua"
    ],

    "সহযোগিতা": [
        "support",
        "help",
        "donate",
        "cooperation"
    ],

    "সেটিংস": [
        "settings",
        "setting",
        "option"
    ]

};


// Search function
function performSmartSearch(keyword) {

    const cards = document.querySelectorAll(".container .card");

    if (!cards.length) return;

    const query = keyword.trim().toLowerCase();

    let found = 0;


    cards.forEach(function (card) {

        // data-name থাকলে সেটা নেবে
        const dataName =
            (card.dataset.name || "").toLowerCase();

        // Card-এর ভেতরের সব text
        const cardText =
            (card.innerText || "").toLowerCase();


        // Alias খুঁজবে
        let aliasText = "";

        Object.keys(searchAliases).forEach(function (key) {

            const aliases = searchAliases[key];

            if (
                dataName === key.toLowerCase() ||
                cardText.includes(key.toLowerCase())
            ) {

                aliasText += " " + aliases.join(" ");

            }

        });


        const searchableText =
            dataName +
            " " +
            cardText +
            " " +
            aliasText;


        if (
            query === "" ||
            searchableText.includes(query)
        ) {

            card.hidden = false;

            found++;

        } else {

            card.hidden = true;

        }

    });


    // No result message
    if (noResult) {

        if (query !== "" && found === 0) {

            noResult.style.display = "block";

        } else {

            noResult.style.display = "none";

        }

    }

}


// Live typing
if (searchInput) {

    searchInput.addEventListener("input", function () {

        performSmartSearch(this.value);

    });

}
// ===== Home Search =====

const homeSearch = document.getElementById("homeSearch");

if (homeSearch) {

    homeSearch.addEventListener("keydown", function(e) {

        if (e.key === "Enter") {

            const keyword = this.value.trim();

            if (keyword !== "") {
                window.location.href = "services.html?search=" + encodeURIComponent(keyword);
            } else {
                window.location.href = "services.html";
            }

        }

    });

}
// ===== Get Search From Home =====

const params = new URLSearchParams(window.location.search);
const searchValue = params.get("search");

if (searchValue && searchInput) {

    searchInput.value = searchValue;

performSmartSearch(searchValue);

}
const hospitalSearch = document.getElementById("hospitalSearch");

if (hospitalSearch) {

    hospitalSearch.addEventListener("keyup", function () {

        const value = this.value.toLowerCase();

        const hospitals = document.querySelectorAll(".hospital-card");

        hospitals.forEach(function (hospital) {

            const name = hospital.dataset.name.toLowerCase();

            if (name.includes(value)) {
                hospital.style.display = "flex";
            } else {
                hospital.style.display = "none";
            }

        });

    });

}
// ===== Share Function =====

function sharePage(title, url) {

    if (navigator.share) {

        navigator.share({
            title: title,
            url: url
        });

    } else {

        alert("আপনার ব্রাউজার Share সমর্থন করে না।");

    }

}

// ==========================
// Customer Support Panel
// ==========================

// Floating Button
const floatingBtn = document.getElementById("floatingSupport");

// Support Elements
const supportSheet = document.getElementById("supportSheet");
const supportOverlay = document.getElementById("supportOverlay");
const closeSupport = document.getElementById("closeSupport");
const facebookSupport = document.getElementById("facebookSupport");

// Open
if(floatingBtn){

    floatingBtn.addEventListener("click",()=>{

        supportSheet.classList.add("show");
        supportOverlay.classList.add("show");

    });

}

// Close Button
if(closeSupport){

    closeSupport.addEventListener("click",closeSupportPanel);

}

// Overlay Close
if(supportOverlay){

    supportOverlay.addEventListener("click",closeSupportPanel);

}

// ESC Key (PC Support)
document.addEventListener("keydown",(e)=>{

    if(e.key==="Escape"){

        closeSupportPanel();

    }

});

// Close Function
function closeSupportPanel(){

    supportSheet.classList.remove("show");
    supportOverlay.classList.remove("show");

}

// Facebook
if(facebookSupport){

    facebookSupport.addEventListener("click",(e)=>{

        e.preventDefault();

        // Page তৈরি হলে শুধু নিচের লিংক পরিবর্তন করবে
        window.open("https://facebook.com/SmartPekua","_blank");

    });

}

console.log(floatingBtn);
console.log(supportSheet);
console.log(supportOverlay);

// =========================================
// SMART PEKUA - RIPPLE EFFECT
// =========================================

document.addEventListener("click", function (e) {

    const target = e.target.closest(
        ".card, .nav-item, button"
    );

    if (!target) return;

    const rect = target.getBoundingClientRect();

    const ripple = document.createElement("span");

    ripple.className = "ripple-circle";

    const size = Math.max(
        rect.width,
        rect.height
    );

    ripple.style.width = size + "px";
    ripple.style.height = size + "px";

    ripple.style.left =
        (e.clientX - rect.left - size / 2) + "px";

    ripple.style.top =
        (e.clientY - rect.top - size / 2) + "px";

    target.classList.add("ripple-effect");

    target.appendChild(ripple);

    setTimeout(function () {
        ripple.remove();
    }, 650);

});

// =========================================
// SMART PEKUA - NOTIFICATION BELL
// =========================================

const notifyButton =
    document.getElementById("notifyButton");

if (notifyButton) {

    notifyButton.addEventListener("click", function () {

        this.classList.remove("bell-shake");

        // Animation restart
        void this.offsetWidth;

        this.classList.add("bell-shake");

    });

}// =========================================
// SMART PEKUA - SERVICE FAVORITE
// =========================================

function toggleServiceFavorite(button) {

    const card = button.closest(".card");

    if (!card) return;


    const id = card.dataset.favoriteId;
    const name = card.dataset.favoriteName;
    const icon = card.dataset.favoriteIcon;


    const item = {

        id: "service-" + id,

        name: name,

        type: "সেবা",

        icon: icon,

        service: true

    };


    if (typeof isFavorite !== "function" ||
        typeof toggleFavorite !== "function") {

        console.log("favorites.js is not loaded");

        return;

    }


    toggleFavorite(item);


    if (isFavorite(item.id)) {

        button.textContent = "★";

        button.classList.add("active");

    } else {

        button.textContent = "☆";

        button.classList.remove("active");

    }

}

// =========================================
// SMART PEKUA - ACTIVE BOTTOM NAVIGATION
// =========================================

document.addEventListener("DOMContentLoaded", function () {

    const navItems =
        document.querySelectorAll(".bottom-nav .nav-item");

    if (!navItems.length) return;


    // বর্তমান পেজের filename
    let currentPage =
        window.location.pathname.split("/").pop();

    // Root হলে index.html ধরা হবে
    if (currentPage === "") {
        currentPage = "index.html";
    }


    navItems.forEach(function (item) {

        const link =
            item.getAttribute("href");

        if (!link) return;


        // আগে active সরানো
        item.classList.remove("active");


        // বর্তমান পেজের সাথে মিললে active
        if (link === currentPage) {

            item.classList.add("active");

        }

    });

});

// =========================================
// SMART PEKUA - NOTIFICATION SHEET
// =========================================

document.addEventListener("DOMContentLoaded", function () {

    const notifyButton =
        document.getElementById("notifyButton");

    const notificationSheet =
        document.getElementById("notificationSheet");

    const notificationOverlay =
        document.getElementById("notificationOverlay");

    const closeNotification =
        document.getElementById("closeNotification");


    if (
        !notifyButton ||
        !notificationSheet ||
        !notificationOverlay
    ) return;


    // Open
    notifyButton.addEventListener("click", function () {

        notificationSheet.classList.add("show");

        notificationOverlay.classList.add("show");

        document.body.style.overflow = "hidden";

    });


    // Close function
    function closeSheet() {

        notificationSheet.classList.remove("show");

        notificationOverlay.classList.remove("show");

        document.body.style.overflow = "";

    }


    // Close button
    if (closeNotification) {

        closeNotification.addEventListener(
            "click",
            closeSheet
        );

    }


    // Overlay click
    notificationOverlay.addEventListener(
        "click",
        closeSheet
    );


    // Android / PC Escape
    document.addEventListener(
        "keydown",
        function (e) {

            if (e.key === "Escape") {

                closeSheet();

            }

        }
    );

});

// =========================================
// SMART PEKUA - NOTIFICATION BADGE SYSTEM
// =========================================

document.addEventListener("DOMContentLoaded", function () {

    const notifyButton =
        document.getElementById("notifyButton");

    const notificationList =
        document.getElementById("notificationList");

    const markAllRead =
        document.getElementById("markAllRead");

    if (!notifyButton || !notificationList) return;


    const READ_KEY =
        "smart_pekua_notifications_read";


    // =====================================
    // Badge তৈরি
    // =====================================

    let badge =
        notifyButton.querySelector(".notification-badge");

    if (!badge) {

        badge =
            document.createElement("span");

        badge.className =
            "notification-badge";

        notifyButton.appendChild(badge);

    }


    // =====================================
    // Unread Count Update
    // =====================================

    function updateNotificationBadge() {

        const unreadItems =
            notificationList.querySelectorAll(
                ".notification-item.unread"
            );

        const count =
            unreadItems.length;


        if (count > 0) {

            badge.textContent =
                count > 9 ? "9+" : count;

            badge.style.display =
                "flex";

        } else {

            badge.style.display =
                "none";

        }

    }


    // =====================================
    // Notification Read
    // =====================================

    function markNotificationsAsRead() {

        const items =
            notificationList.querySelectorAll(
                ".notification-item"
            );


        items.forEach(function (item) {

            item.classList.remove("unread");

            item.classList.add("read");

        });


        localStorage.setItem(
            READ_KEY,
            "true"
        );


        updateNotificationBadge();

    }


    // =====================================
    // সব পড়া হয়েছে Button
    // =====================================

    if (markAllRead) {

        markAllRead.addEventListener(
            "click",
            function () {

                markNotificationsAsRead();

            }
        );

    }


    // =====================================
    // প্রথম অবস্থায় Badge
    // =====================================

    const alreadyRead =
        localStorage.getItem(READ_KEY);


    if (alreadyRead === "true") {

        const items =
            notificationList.querySelectorAll(
                ".notification-item"
            );


        items.forEach(function (item) {

            item.classList.remove("unread");

            item.classList.add("read");

        });

    }


    updateNotificationBadge();

});