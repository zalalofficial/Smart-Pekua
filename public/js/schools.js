// =========================================
// SMART PEKUA
// Education Institutions
// =========================================

const schools = [

    {
        id: "pekua-gmc",

        name: "পেকুয়া সরকারি মডেল জি. এম. সি. ইনস্টিটিউশন",

        description:
            "উপজেলার অন্যতম প্রাচীন সরকারি মাধ্যমিক বিদ্যালয়",

        location:
            "চৌমুহনী",

        eiin: "106235",

        phone: "01607-768699",

        map:
            "https://maps.app.goo.gl/5cSU3y4CxHhjmPa37?g_st=ac",

        image:
            "images/schools/pekua-gmc.jpg"
    },


    {
        id: "zia-college",

        name: "শহীদ জিয়াউর রহমান উপকূলীয় কলেজ",

        description:
            "উচ্চমাধ্যমিক ও ডিগ্রি স্তরের প্রধান কলেজ",

        location:
            "পেকুয়া সদর",

        eiin: "106244",

        phone: "01715-276267",

        map:
            "https://maps.app.goo.gl/VdFW6PDKKsueM85C7",

        image:
            "images/schools/zia-college.jpg"
    },


    {
        id: "pekua-girls",

        name: "পেকুয়া বালিকা উচ্চ বিদ্যালয়",

        description:
            "নারী শিক্ষার প্রসারে মূল মাধ্যমিক বিদ্যালয়",

        location:
            "মেইন রোড",

        eiin: "106242",

        phone: "01619-508013",

        map:
            "https://maps.app.goo.gl/Te5hqYKZ4m5Woxz89",

        image:
            "images/schools/pekua-girls.jpg"
    },


    {
        id: "mognama-high",

        name: "মগনামা উচ্চ বিদ্যালয়",

        description:
            "মগনামা ইউনিয়নের ঐতিহ্যবাহী একটি মাধ্যমিক বিদ্যালয়",

        location:
            "মগনামা ইউনিয়ন",

        eiin: "106236",

        phone: "01713-452687",

        map:
            "https://maps.app.goo.gl/n2kriEVi8d5yQyBj9",

        image:
            "images/schools/mognama-high.jpg"
    },


    {
        id: "pekua-ideal",

        name: "পেকুয়া আইডিয়াল উচ্চ বিদ্যালয়",

        description:
            "পেকুয়া সদর এলাকায় অবস্থিত বেসরকারি মাধ্যমিক বিদ্যালয়",

        location:
            "পেকুয়া সদর",

        eiin: "139447",

        phone: "01876-208268",

        map:
            "https://maps.app.goo.gl/x48XDRE8xCBwYd1v5",

        image:
            "images/schools/pekua-ideal.jpg"
    },


    {
        id: "uttar-mehernama",

        name: "উত্তর মেহেরনামা সরকারি প্রাথমিক বিদ্যালয়",

        description:
            "উত্তর মেহেরনামা এলাকার সরকারি প্রাথমিক বিদ্যালয়",

        location:
            "উত্তর মেহেরনামা",

        eiin: "",

        phone: "01816-261132",

        map:
            "https://maps.app.goo.gl/NEysDoQQ6CzdsgaZ7",

        image:
            "images/schools/uttar-mehernama.jpg"
    }

];


// =========================================
// Elements
// =========================================

const schoolsList =
    document.getElementById("schoolsList");

const searchSchool =
    document.getElementById("searchSchool");

const noSchoolResult =
    document.getElementById("noSchoolResult");


// =========================================
// Show Schools
// =========================================

function showSchools(list) {

    schoolsList.innerHTML = "";


    if (list.length === 0) {

        noSchoolResult.style.display = "block";

        return;

    }


    noSchoolResult.style.display = "none";


    list.forEach((school) => {

        const card =
            document.createElement("a");


        card.href =
            `school-details.html?id=${encodeURIComponent(school.id)}`;


        card.className =
            "school-card";


        card.innerHTML = `

            <div class="school-image">

                <img
                    src="${school.image}"
                    alt="${school.name}"
                    loading="lazy"
                >

            </div>


            <div class="school-content">

                <h3>
                    ${school.name}
                </h3>


                <p class="school-location">
                    📍 ${school.location}
                </p>


                <p class="school-description">
                    ${school.description}
                </p>


                <span class="school-details-btn">
                    বিস্তারিত দেখুন →
                </span>

            </div>

        `;


        schoolsList.appendChild(card);

    });

}


// =========================================
// Search
// =========================================

if (searchSchool) {

    searchSchool.addEventListener(
        "input",
        function () {

            const keyword =
                this.value
                    .trim()
                    .toLowerCase();


            if (!keyword) {

                showSchools(schools);

                return;

            }


            const filtered =
                schools.filter(
                    school => {

                        return (

                            school.name
                                .toLowerCase()
                                .includes(keyword)

                            ||

                            school.description
                                .toLowerCase()
                                .includes(keyword)

                            ||

                            school.location
                                .toLowerCase()
                                .includes(keyword)

                            ||

                            school.eiin
                                .includes(keyword)

                        );

                    }
                );


            showSchools(filtered);

        }
    );

}


// =========================================
// Start
// =========================================

console.log("Schools JS Loaded!");

showSchools(schools);