const donorList = document.getElementById("donorList");
const donorSearch = document.getElementById("donorSearch");
const bloodButtons = document.querySelectorAll(".blood-btn");

let donors = [];
let currentGroup = "all";

// Load JSON
fetch("data/blood-donors.json")
.then(response => response.json())
.then(data => {
    donors = data;
    filterDonors();
})
.catch(error => {
    console.log("Blood Donor JSON Error:", error);
});

// Blood Group Color
function getBloodClass(group){

    if(group.startsWith("AB")) return "blood-ab";
    if(group.startsWith("A")) return "blood-a";
    if(group.startsWith("B")) return "blood-b";
    if(group.startsWith("O")) return "blood-o";

    return "";

}

// Show Donors
function showDonors(list){

    donorList.innerHTML = "";

    if(list.length===0){

        donorList.innerHTML=`
        <div class="donor-card">
            <div class="donor-info" style="text-align:center">
                <h2>😔 কোনো রক্তদাতা পাওয়া যায়নি</h2>
            </div>
        </div>
        `;

        return;
    }

    list.forEach(donor=>{

        const phoneButton=donor.phone

        ?`
        <a href="tel:${donor.phone}" class="call-btn">
            📞 কল
        </a>
        `

        :`
        <span class="disabled-btn">
            ⏳ নম্বর সংগ্রহ করা হচ্ছে
        </span>
        `;

        donorList.innerHTML+=`

<div class="donor-card">

<img src="${donor.image}"
class="donor-image"
onerror="this.src='images/avatar.png'">

<div class="donor-info">

<div class="donor-title">

<h2 class="donor-name">
${donor.name}
</h2>

<span class="donor-badge">
❤️ রক্তদাতা
</span>

</div>

<div class="blood-group ${getBloodClass(donor.blood)}">
🩸 ${donor.blood}
</div>

<div class="donor-union">
${donor.union}
</div>

<div class="donor-buttons">

${phoneButton}

<a href="blood-donor-details.html?id=${donor.id}"
class="details-btn">

👁 বিস্তারিত

</a>

</div>

</div>

</div>

`;

    });

}

// Filter Function
function filterDonors(){

    const keyword=donorSearch.value.toLowerCase();

    let filtered=donors.filter(donor=>

        donor.name.toLowerCase().includes(keyword) ||

        donor.blood.toLowerCase().includes(keyword) ||

        donor.union.toLowerCase().includes(keyword)

    );

    if(currentGroup!=="all"){

        filtered=filtered.filter(donor=>donor.blood===currentGroup);

    }

    showDonors(filtered);

}

// Search
donorSearch.addEventListener("keyup",filterDonors);

// Blood Group Buttons
bloodButtons.forEach(btn=>{

    btn.addEventListener("click",()=>{

        bloodButtons.forEach(b=>b.classList.remove("active"));

        btn.classList.add("active");

        currentGroup=btn.dataset.group;

        filterDonors();

    });

});