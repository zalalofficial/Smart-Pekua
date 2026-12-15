// =========================================
// SMART PEKUA
// Contributors / সার্বিক সহযোগিতায়
// HopWeb APK Compatible
// Offline Data
// =========================================


// =========================================
// Elements
// =========================================

const contributorsList =
    document.getElementById("contributorsList");

const contributorsSearch =
    document.getElementById("contributorsSearch");


// =========================================
// Contributors Data
// =========================================
// APK-এর জন্য JSON fetch ব্যবহার করা হচ্ছে না।

const contributors = [

    {
        name: "মোঃ জালাল উদ্দিন",

        designation:
            "Founder Of Smart Pekua",

        phone:
            "01819-193333",

        address:
            "হিরাবুনিয়া পাড়া, টইটং, পেকুয়া, কক্সবাজার",

        supportType:
            "Smart Pekua অ্যাপের পরিচালক",

        image:
            "images/blood-donors/zalal-khan-rony.jpg"
    },

      {
        name: "মোঃ রেজাউল করিম",

        designation:
            "সাপ্তাহিক সময়ের নিউজ নিউজ পোর্টালের পেকুয়া প্রতিনিধি",

        phone:
            "01822-335522",

        address:
            "পূর্ব সোনাইছড়ী, টইটং, পেকুয়া, কক্সবাজার",

        supportType:
            "সাংবাদিকদের তথ্য সংগ্রহ",

        image:
            "images/contributors/rezaul-karim.jpg"
    },

    {
        name: "মোঃ রেজাউল আজিম",

        designation:
            "ব্যবসায়ী এবং রক্তদাতা",

        phone:
            "01827-526587",

        address:
            "হিরাবুনিয়া পাড়া, হাজীর বাজার, টইটং, পেকুয়া, কক্সবাজার",

        supportType:
            "হাসপাতাল এবং রক্তদাতার তথ্য সংগ্রহ",

        image:
            "images/contributors/rezaul-azim.jpg"
    }

];


// =========================================
// Display Contributors
// =========================================

function displayContributors(list) {

    if (!contributorsList) {
        return;
    }


    contributorsList.innerHTML = "";


    if (!list || list.length === 0) {

        contributorsList.innerHTML = `

            <div class="contributors-empty">

                <div class="contributors-empty-icon">
                    📭
                </div>

                <h3>
                    কোনো তথ্য পাওয়া যায়নি
                </h3>

                <p>
                    বর্তমানে সার্বিক সহযোগিতায়
                    কোনো তথ্য নেই।
                </p>

            </div>

        `;

        return;
    }


    list.forEach((contributor) => {

        const card =
            document.createElement("article");


        card.className =
            "contributor-card";


        const image =
            contributor.image ||
            "images/avatar.png";


        card.innerHTML = `

            <!-- Profile Image -->

            <div class="contributor-image-box">

                <img
                    src="${escapeHtml(image)}"
                    alt="${escapeHtml(
                        contributor.name ||
                        "সহযোগী"
                    )}"
                    class="contributor-image"
                    onerror="
                        this.src='images/avatar.png';
                    "
                >

            </div>


            <!-- Profile Content -->

            <div class="contributor-content">


                <!-- Name -->

                <h2 class="contributor-name">

                    ${escapeHtml(
                        contributor.name ||
                        "নাম পাওয়া যায়নি"
                    )}

                </h2>


                <!-- Designation -->

                ${
                    contributor.designation
                    ?
                    `

                    <p class="contributor-designation">

                        ${escapeHtml(
                            contributor.designation
                        )}

                    </p>

                    `
                    :
                    ""
                }


                <!-- Support Type -->

                ${
                    contributor.supportType
                    ?
                    `

                    <div class="contributor-support">

                        <span class="support-icon">
                            🤝
                        </span>

                        <span>

                            ${escapeHtml(
                                contributor.supportType
                            )}

                        </span>

                    </div>

                    `
                    :
                    ""
                }


                <!-- Address -->

                ${
                    contributor.address
                    ?
                    `

                    <div class="contributor-info">

                        <span class="info-icon">
                            📍
                        </span>

                        <span>

                            ${escapeHtml(
                                contributor.address
                            )}

                        </span>

                    </div>

                    `
                    :
                    ""
                }


                <!-- Phone -->

                ${
                    contributor.phone
                    ?
                    `

                    <div class="contributor-actions">

                        <a
                            href="tel:${escapeHtml(
                                contributor.phone
                            )}"
                            class="contributor-call-btn">

                            📞 কল করুন

                        </a>

                    </div>

                    `
                    :
                    ""
                }


            </div>

        `;


        contributorsList.appendChild(card);

    });

}


// =========================================
// Search
// =========================================

if (contributorsSearch) {

    contributorsSearch.addEventListener(
        "input",
        function () {

            const keyword =
                contributorsSearch.value
                    .trim()
                    .toLowerCase();


            const filtered =
                contributors.filter(
                    function (contributor) {

                        const searchableText = [

                            contributor.name,

                            contributor.designation,

                            contributor.phone,

                            contributor.address,

                            contributor.supportType

                        ]
                        .filter(Boolean)
                        .join(" ")
                        .toLowerCase();


                        return (
                            !keyword ||
                            searchableText.includes(
                                keyword
                            )
                        );

                    }
                );


            displayContributors(
                filtered
            );

        }
    );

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

displayContributors(
    contributors
);