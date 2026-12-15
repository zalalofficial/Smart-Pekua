// =========================================
// SMART PEKUA
// Education Institution Details
// =========================================

const schoolDetails =
    document.getElementById("schoolDetails");


// =========================================
// Get ID From URL
// =========================================

const params =
    new URLSearchParams(window.location.search);

const schoolId =
    params.get("id");


// =========================================
// Find School
// =========================================

const school =
    schools.find(
        item => item.id === schoolId
    );


// =========================================
// Show Details
// =========================================

if (!school) {

    schoolDetails.innerHTML = `

        <div class="school-not-found">

            😔

            <h2>
                শিক্ষা প্রতিষ্ঠান পাওয়া যায়নি
            </h2>

            <a href="school.html">
                ← শিক্ষা প্রতিষ্ঠানের তালিকায় ফিরুন
            </a>

        </div>

    `;

} else {

    schoolDetails.innerHTML = `

        <div class="school-detail-card">

            <!-- Image -->

            <div class="school-detail-image">

                <img
                    src="${school.image}"
                    alt="${school.name}">

            </div>


            <!-- Content -->

            <div class="school-detail-content">

                <h2>
                    ${school.name}
                </h2>


                <p class="school-detail-description">

                    ${school.description}

                </p>


                <!-- Location -->

                <div class="school-info-row">

                    <div class="school-info-icon">
                        📍
                    </div>

                    <div>

                        <small>
                            অবস্থান
                        </small>

                        <p>
                            ${school.location}
                        </p>

                    </div>

                </div>


                <!-- EIIN -->

                ${
                    school.eiin
                    ?
                    `
                    <div class="school-info-row">

                        <div class="school-info-icon">
                            🏫
                        </div>

                        <div>

                            <small>
                                EIIN নম্বর
                            </small>

                            <p>
                                ${school.eiin}
                            </p>

                        </div>

                    </div>
                    `
                    :
                    ""
                }


                <!-- Phone -->

                <div class="school-info-row">

                    <div class="school-info-icon">
                        📞
                    </div>

                    <div>

                        <small>
                            যোগাযোগ নম্বর
                        </small>

                        <p>
                            ${school.phone}
                        </p>

                    </div>

                </div>


                <!-- Buttons -->

                <div class="school-action-buttons">

                    <a
                        href="tel:${school.phone}"
                        class="school-call-btn">

                        📞 কল করুন

                    </a>


                    <a
                        href="${school.map}"
                        target="_blank"
                        rel="noopener"
                        class="school-map-btn">

                        📍 ম্যাপ দেখুন

                    </a>

                </div>

            </div>

        </div>

    `;

}