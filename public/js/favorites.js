// ===============================
// Smart Pekua Favorite System
// ===============================

const STORAGE_KEY = "smart_pekua_favorites";

// সব Favorite লোড
function getFavorites() {

    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

}

// Save
function saveFavorites(favorites) {

    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));

}

// Favorite কিনা
function isFavorite(id) {

    const favorites = getFavorites();

    return favorites.some(item => item.id === id);

}

// Add / Remove
function toggleFavorite(item) {

    let favorites = getFavorites();

    const index = favorites.findIndex(f => f.id === item.id);

    if(index === -1){

        favorites.push(item);

    }else{

        favorites.splice(index,1);

    }

    saveFavorites(favorites);

}

// শুধু Add
function addFavorite(item){

    let favorites = getFavorites();

    if(!favorites.some(f=>f.id===item.id)){

        favorites.push(item);

        saveFavorites(favorites);

    }

}

// Remove
function removeFavorite(id){

    let favorites = getFavorites();

    favorites = favorites.filter(item=>item.id!==id);

    saveFavorites(favorites);

}

// মোট Favorite
function getFavoriteCount(){

    return getFavorites().length;

}

// Favorite Page Load
// =========================================

function loadFavorites(containerId) {

    const container = document.getElementById(containerId);

    if (!container) return;

    const favorites = getFavorites();


    // No Favorites
    if (favorites.length === 0) {

        container.innerHTML = `

        <div class="favorite-empty">

            <div class="empty-icon">❤️</div>

            <h2>কোনো প্রিয় সেবা নেই</h2>

            <p>
                আপনার পছন্দের সেবা বা তথ্যের পাশে
                ☆ চাপ দিয়ে এখানে সংরক্ষণ করুন।
            </p>

            <a href="services.html" class="empty-service-btn">
                📂 সেবাসমূহ দেখুন
            </a>

        </div>

        `;

        return;

    }


    container.innerHTML = `

        <div class="favorite-title">

            <h2>❤️ আপনার প্রিয় তালিকা</h2>

            <span>${favorites.length}টি</span>

        </div>

        <div class="favorite-grid" id="favoriteGrid"></div>

    `;


    const grid =
        document.getElementById("favoriteGrid");


    favorites.forEach(function (item, index) {


        // =================================
        // SERVICE FAVORITE
        // =================================

        if (item.service) {

            const card =
                document.createElement("div");

            card.className =
                "favorite-service-card";

            card.style.animationDelay =
                (index * 0.06) + "s";


            card.innerHTML = `

                <a
                    href="${getServiceLink(item.id)}"
                    class="favorite-service-link"
                >

                    <div class="favorite-service-icon">
                        ${item.icon || "📂"}
                    </div>

                    <h3>
                        ${item.name}
                    </h3>

                    <span>
                        ${item.type || "সেবা"}
                    </span>

                </a>


                <button
                    class="favorite-remove-btn"
                    onclick="removeServiceFavorite('${item.id}', '${containerId}')"
                >
                    ❤️
                </button>

            `;


            grid.appendChild(card);

        }


        // =================================
        // OLD HOSPITAL / DOCTOR FAVORITE
        // =================================

        else {

            const card =
                document.createElement("div");

            card.className =
                "hospital-card";

            card.style.animationDelay =
                (index * 0.06) + "s";


            card.innerHTML = `

                <button
                    class="favorite-btn active"
                    onclick="removeFavorite('${item.id}'); loadFavorites('${containerId}')"
                >
                    ❤️
                </button>


                <img
                    src="${item.image || 'images/avatar.png'}"
                    class="hospital-image"
                    onerror="this.src='images/avatar.png'"
                >


                <div class="hospital-info">

                    <h2 class="hospital-name">
                        ${item.name}
                    </h2>

                    <div class="hospital-type">
                        ${item.type || ""}
                    </div>


                    <div class="hospital-buttons">

                        ${
                            item.phone
                            ? `
                            <a
                                href="tel:${item.phone}"
                                class="call-btn"
                            >
                                📞 কল
                            </a>
                            `
                            : ""
                        }


                        ${
                            item.map
                            ? `
                            <a
                                href="${item.map}"
                                target="_blank"
                                class="map-btn"
                            >
                                🗺️ ম্যাপ
                            </a>
                            `
                            : ""
                        }


                        ${
                            item.details
                            ? `
                            <a
                                href="${item.details}"
                                class="details-btn"
                            >
                                বিস্তারিত
                            </a>
                            `
                            : ""
                        }

                    </div>

                </div>

            `;


            grid.appendChild(card);

        }

    });

}

// =========================================
// Service Favorite Helpers
// =========================================

function getServiceLink(id) {

    const links = {

        "service-upazila":
            "upazila-details.html",

        "service-union":
            "union.html",

        "service-hospitals":
            "hospitals.html",

        "service-doctors":
            "doctors.html",

        "service-ambulances":
            "ambulances.html",

        "service-blood-donors":
            "blood-donors.html",

        "service-police":
            "police.html",

        "service-fire":
            "fire.html",

        "service-lawyer":
            "lawyer.html",

        "service-content-creators":
            "content-creators.html",

        "service-exam-results":
            "exam-results.html",

        "service-journalists":
            "journalists.html",

        "service-school":
            "school.html",

        "service-electricity":
            "electricity.html",

        "service-hotel":
            "hotel.html",

        "service-bus":
            "bus.html",

        "service-news":
            "news.html",

        "service-tourist":
            "tourist.html",

        "service-complaint":
            "complaint.html",

        "service-emergency":
            "emergency.html",

        "service-about":
            "about.html",

        "service-support":
            "support.html",

        "service-settings":
            "settings.html"

    };


    return links[id] || "services.html";

}


function removeServiceFavorite(
    id,
    containerId
) {

    removeFavorite(id);

    loadFavorites(containerId);

}


window.removeServiceFavorite =
    removeServiceFavorite;

window.getServiceLink =
    getServiceLink;

window.isFavorite = isFavorite;
window.toggleFavorite = toggleFavorite;
window.getFavorites = getFavorites;
window.loadFavorites = loadFavorites;
window.removeFavorite = removeFavorite;