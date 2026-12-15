// =========================================
// SMART PEKUA
// Kazi Offices - User Side
// Offline / APK Compatible
// =========================================


// =========================================
// Elements
// =========================================

const kaziList =
    document.getElementById("kaziList");

const kaziSearch =
    document.getElementById("kaziSearch");


// =========================================
// Data
// =========================================
// Local JSON-এর পরিবর্তে ডাটা সরাসরি JS-এ রাখা হয়েছে
// যাতে HopWeb APK/WebView-তে কাজ করে।

let kaziOffices = [
    {
        "id": "kazi-001",
        "name": "রাজখালী ইউনিয়ন কাজী অফিস",
        "kaziName": "ফিরোজ আহমদ",
        "phone": "01824490027",
        "address": "সিকদার পাড়া ৩ নং ওয়ার্ড, রাজখালী, পেকুয়া, কক্সবাজার",
        "area": "রাজখালী",
        "service": "বিবাহ ও তালাক রেজিস্ট্রেশন",
        "time": "২৪ ঘন্টা",
        "map": "",
        "officeImage": "images/kazi-offices/kazi-profile.png",
        "kaziImage": "images/kazi-offices/kazi-profile.png"
    },

    {
        "id": "kazi-002",
        "name": "টইটং ইউনিয়ন কাজী অফিস",
        "kaziName": "মাহমুদুল হক",
        "phone": "01719974325",
        "address": "টৈটং ইউনিয়ন, উপজেলা-পেকুয়া, কক্সবাজার",
        "area": "টৈটং",
        "service": "বিবাহ ও তালাক রেজিস্ট্রেশন",
        "time": "২৪ ঘন্টা",
        "map": "https://maps.app.goo.gl/hV9rDqo3gBfZd55A8",
        "officeImage": "images/kazi-offices/kazi-profile.png",
        "kaziImage": "images/avatar.png"
    },

    {
        "id": "kazi-003",
        "name": "বারবাকিয়া ইউনিয়ন কাজী অফিস",
        "kaziName": "শরাফাতুল ইসলাম",
        "phone": "01832343233",
        "address": "বারবাকিয়া বাজার, উপজেলা-পেকুয়া, কক্সবাজার",
        "area": "বারবাকিয়া",
        "service": "বিবাহ ও তালাক রেজিস্ট্রেশন",
        "time": "২৪ ঘন্টা",
        "map": "",
        "officeImage": "images/kazi-offices/kazi-profile.png",
        "kaziImage": "images/avatar.png"
    },

    {
        "id": "kazi-004",
        "name": "পেকুয়া সদর ইউনিয়ন কাজী অফিস",
        "kaziName": "শাহাদাতুল ইসলাম",
        "phone": "01813555518",
        "address": "পেকুয়া বাজার, উপজেলা-পেকুয়া, কক্সবাজার",
        "area": "পেকুয়া সদর",
        "service": "বিবাহ ও তালাক রেজিস্ট্রেশন",
        "time": "২৪ ঘন্টা",
        "map": "",
        "officeImage": "images/kazi-offices/kazi-profile.png",
        "kaziImage": "images/avatar.png"
    },

    {
        "id": "kazi-005",
        "name": "মগনামা ইউনিয়ন কাজী অফিস",
        "kaziName": "ছাআদাতুল ইসলাম",
        "phone": "01678008810",
        "address": "কাজী মার্কেট মগনামা, উপজেলা-পেকুয়া, কক্সবাজার",
        "area": "মগনামা",
        "service": "বিবাহ ও তালাক রেজিস্ট্রেশন",
        "time": "২৪ ঘন্টা",
        "map": "",
        "officeImage": "images/kazi-offices/kazi-profile.png",
        "kaziImage": "images/avatar.png"
    },

    {
        "id": "kazi-006",
        "name": "উজানটিয়া ইউনিয়ন কাজী অফিস",
        "kaziName": "হাবিবুল্লাহ জাহাঙ্গীর",
        "phone": "01555772241",
        "address": "নুরুল আবছার মার্কেট, সোনালী বাজার, উজানটিয়া, পেকুয়া, কক্সবাজার",
        "area": "উজানটিয়া",
        "service": "বিবাহ ও তালাক রেজিস্ট্রেশন",
        "time": "২৪ ঘন্টা",
        "map": "",
        "officeImage": "images/kazi-offices/kazi-profile.png",
        "kaziImage": "images/avatar.png"
    },

    {
        "id": "kazi-007",
        "name": "শিলখালী ইউনিয়ন কাজী অফিস",
        "kaziName": "ওয়াহিদুর রহমান",
        "phone": "01822631205",
        "address": "শিলখালী হাইস্কুল ষ্টেশন, উপজেলা-পেকুয়া, কক্সবাজার",
        "area": "শিলখালী",
        "service": "বিবাহ ও তালাক রেজিস্ট্রেশন",
        "time": "২৪ ঘন্টা",
        "map": "",
        "officeImage": "images/kazi-offices/kazi-profile.png",
        "kaziImage": "images/avatar.png"
    },

    {
        "id": "kazi-008",
        "name": "পেকুয়া হিন্দু ম্যারেজ রেজিস্ট্রার",
        "kaziName": "প্রদীপ কুমার সুশীল",
        "phone": "01817701505",
        "address": "পেকুয়া কেন্দ্রীয় কালী মন্দির, পেকুয়া, কক্সবাজার",
        "area": "পেকুয়া",
        "service": "বিবাহ ও তালাক রেজিস্ট্রেশন",
        "time": "২৪ ঘন্টা",
        "map": "",
        "officeImage": "images/kazi-offices/kazi-profile.png",
        "kaziImage": "images/avatar.png"
    }
];


// =========================================
// Load Kazi Offices
// =========================================

function loadKaziOffices() {

    if (!kaziList) {
        return;
    }

    kaziList.innerHTML = `
        <div class="kazi-loading">
            ⏳ কাজী অফিসের তথ্য লোড হচ্ছে...
        </div>
    `;

    // সামান্য delay শুধু loading effect দেখানোর জন্য
    setTimeout(() => {
        showKaziOffices(kaziOffices);
    }, 100);

}


// =========================================
// Show Kazi Offices
// =========================================

function showKaziOffices(list) {

    if (!kaziList) {
        return;
    }

    kaziList.innerHTML = "";


    // =====================================
    // Empty
    // =====================================

    if (!list || list.length === 0) {

        kaziList.innerHTML = `
            <div class="kazi-empty">

                <div class="kazi-empty-icon">
                    📭
                </div>

                <h3>
                    কোনো কাজী অফিস পাওয়া যায়নি
                </h3>

                <p>
                    বর্তমানে দেখানোর মতো তথ্য নেই।
                </p>

            </div>
        `;

        return;

    }


    // =====================================
    // Cards
    // =====================================

    list.forEach(kazi => {

        const card =
            document.createElement("article");

        card.className =
            "kazi-card";


        const image =
            kazi.officeImage ||
            "images/avatar.png";


        const name =
            kazi.name ||
            "কাজী অফিস";


        const kaziName =
            kazi.kaziName ||
            "কাজীর নাম দেওয়া হয়নি";


        const type =
            kazi.service ||
            "বিবাহ ও তালাক রেজিস্ট্রেশন";


        const address =
            kazi.address ||
            "ঠিকানা দেওয়া হয়নি";


        const area =
            kazi.area ||
            "";


        const phone =
            kazi.phone ||
            "";


        const time =
            kazi.time ||
            "সময় উল্লেখ নেই";


        const map =
            kazi.map ||
            "#";


        const detailsUrl =
            `kazi-office-details.html?id=${encodeURIComponent(
                kazi.id
            )}`;


        card.innerHTML = `

            <!-- Card Top -->

            <div class="kazi-card-top">

                <img
                    src="${escapeHtml(image)}"
                    class="kazi-office-image"
                    alt="${escapeHtml(name)}"
                    onerror="this.src='images/avatar.png'">


                <div class="kazi-card-info">

                    <h2>
                        ${escapeHtml(name)}
                    </h2>

                    <p class="kazi-name">
                        👤 ${escapeHtml(kaziName)}
                    </p>

                    <span class="kazi-type">
                        ⚖️ ${escapeHtml(type)}
                    </span>

                </div>


                <!-- Favorite -->

                <button
                    type="button"
                    class="kazi-favorite-btn"
                    data-id="${escapeHtml(kazi.id)}">

                    🤍

                </button>

            </div>


            <!-- Details -->

            <div class="kazi-details">

                <div class="kazi-detail-row">

                    <span class="kazi-detail-icon">
                        📍
                    </span>

                    <span>
                        ${escapeHtml(address)}
                        ${
                            area
                            ? `, ${escapeHtml(area)}`
                            : ""
                        }
                    </span>

                </div>


                <div class="kazi-detail-row">

                    <span class="kazi-detail-icon">
                        🕒
                    </span>

                    <span>
                        ${escapeHtml(time)}
                    </span>

                </div>

            </div>


            <!-- Buttons -->

            <div class="kazi-buttons">

                <a
                    href="${
                        phone
                        ? `tel:${escapeHtml(phone)}`
                        : "#"
                    }"
                    class="kazi-call-btn">

                    📞 কল

                </a>


                <a
                    href="${escapeHtml(map)}"
                    target="_blank"
                    rel="noopener"
                    class="kazi-map-btn">

                    📍 লোকেশন

                </a>


                <a
                    href="${detailsUrl}"
                    class="kazi-details-btn">

                    বিস্তারিত

                </a>

            </div>

        `;


        kaziList.appendChild(card);

    });


    updateFavoriteButtons();

}


// =========================================
// Search
// =========================================

if (kaziSearch) {

    kaziSearch.addEventListener(
        "input",
        () => {

            const keyword =
                kaziSearch.value
                    .trim()
                    .toLowerCase();


            const filtered =
                kaziOffices.filter(kazi => {

                    const searchableText = [

                        kazi.name,

                        kazi.kaziName,

                        kazi.phone,

                        kazi.address,

                        kazi.area,

                        kazi.service,

                        kazi.time

                    ]
                    .filter(Boolean)
                    .join(" ")
                    .toLowerCase();


                    return searchableText.includes(
                        keyword
                    );

                });


            showKaziOffices(filtered);

        }
    );

}


// =========================================
// Favorite Button
// =========================================

if (kaziList) {

    kaziList.addEventListener(
        "click",
        event => {

            const button =
                event.target.closest(
                    ".kazi-favorite-btn"
                );


            if (!button) {
                return;
            }


            const id =
                button.dataset.id;


            const kazi =
                kaziOffices.find(
                    item =>
                        String(item.id) ===
                        String(id)
                );


            if (!kazi) {
                return;
            }


            // Existing Smart Pekua Favorite System

            if (
                typeof favoriteKaziOffice ===
                "function"
            ) {

                favoriteKaziOffice(kazi);

            }

            else if (
                typeof toggleFavorite ===
                "function"
            ) {

                toggleFavorite({

                    id: kazi.id,

                    name: kazi.name,

                    image:
                        kazi.officeImage ||
                        "images/avatar.png",

                    phone: kazi.phone,

                    map: kazi.map,

                    type: "⚖️ কাজী অফিস",

                    details:
                        `kazi-office-details.html?id=${kazi.id}`

                });

            }


            updateFavoriteButtons();

        }
    );

}


// =========================================
// Update Favorite Buttons
// =========================================

function updateFavoriteButtons() {

    const buttons =
        document.querySelectorAll(
            ".kazi-favorite-btn"
        );


    buttons.forEach(button => {

        const id =
            button.dataset.id;


        let active = false;


        if (
            typeof isFavorite ===
            "function"
        ) {

            active =
                isFavorite(id);

        }


        button.textContent =
            active
                ? "❤️"
                : "🤍";


        button.classList.toggle(
            "active",
            active
        );

    });

}


// =========================================
// Escape HTML
// =========================================

function escapeHtml(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "";

    }


    return String(value)

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );

}


// =========================================
// Start
// =========================================

loadKaziOffices();