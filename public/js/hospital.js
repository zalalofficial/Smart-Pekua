const hospitalList = document.getElementById("hospitalList");
const hospitalSearch = document.getElementById("hospitalSearch");

function renderHospitals(list) {

hospitalList.innerHTML = "";

list.forEach(hospital => {

hospitalList.innerHTML += `

<div class="hospital-card">

<img src="${hospital.image}" class="hospital-image">

<div class="hospital-info">

<h2>${hospital.name}</h2>

<div class="hospital-address">
📍 ${hospital.address}
</div>

<div class="hospital-time">
🕒 ${hospital.time}
</div>

<div class="hospital-phone">
📞 ${hospital.phone}
</div>

<div class="hospital-buttons">

<a href="tel:${hospital.phone}"
class="call-btn">
কল
</a>

<a href="hospital-details.html?id=${hospital.id}"
class="details-btn">
বিস্তারিত
</a>

</div>

</div>

</div>

`;

});

}

renderHospitals(hospitals);

hospitalSearch.addEventListener("input", function(){

const keyword = this.value.toLowerCase();

const filtered = hospitals.filter(hospital =>
hospital.name.toLowerCase().includes(keyword)
);

renderHospitals(filtered);

});