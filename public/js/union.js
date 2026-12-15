// ===============================
// Smart Pekua - Union Search
// ===============================

const searchInput = document.getElementById("searchUnion");
const cards = document.querySelectorAll(".union-card");

if (searchInput) {

    searchInput.addEventListener("keyup", function () {

        const value = this.value.trim().toLowerCase();

        cards.forEach(card => {

            const name = card.dataset.name.toLowerCase();

            if (name.includes(value)) {

                card.style.display = "block";

            } else {

                card.style.display = "none";

            }

        });

    });

}

// ===============================
// Image Error Handler
// ===============================

document.querySelectorAll(".union-card img").forEach(img => {

    img.onerror = function () {

        this.src = "images/no-image.png";

    };

});

// ===============================
// Card Animation
// ===============================

window.addEventListener("load", () => {

    cards.forEach((card, index) => {

        card.style.opacity = "0";
        card.style.transform = "translateY(20px)";

        setTimeout(() => {

            card.style.transition = "all .4s ease";

            card.style.opacity = "1";
            card.style.transform = "translateY(0)";

        }, index * 80);

    });

});