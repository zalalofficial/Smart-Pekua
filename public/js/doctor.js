const doctorList = document.getElementById("doctorList");
const searchInput = document.getElementById("doctorSearch");

let doctors = [];

fetch("data/doctors.json")
.then(response => response.json())
.then(data => {

    doctors = data;
    showDoctors(doctors);

});

function showDoctors(list){

    doctorList.innerHTML = "";

    list.forEach(doctor=>{

        const phoneButton = doctor.phone
        ? `<a href="tel:${doctor.phone}" class="call-btn">📞 কল</a>`
        : `<a class="call-btn disabled">নম্বর নেই</a>`;

        doctorList.innerHTML += `

<div class="doctor-card">

<button class="favorite-btn"
onclick="toggleFavorite({
id:'doctor-${doctor.id}',
name:'${doctor.name}',
type:'👨‍⚕️ ডাক্তার',
image:'${doctor.image}',
page:'doctor.html?id=${doctor.id}'
})">
🤍
</button>

<img src="${doctor.image}"
class="doctor-avatar"
onerror="this.src='images/avatar.png'">

<div class="doctor-info">

<div class="doctor-name">${doctor.name}</div>

<div class="doctor-degree">
${doctor.degree}
</div>

<div class="doctor-speciality">
🩺 ${doctor.speciality}
</div>

<div class="doctor-hospital">
🏥 ${doctor.hospital}
</div>

<div class="doctor-phone">
${doctor.phone ? "📞 "+doctor.phone : "📞 নম্বর সংগ্রহাধীন"}
</div>

<div class="doctor-buttons">

${phoneButton}

<a href="doctor.html?id=${doctor.id}"
class="details-btn">
বিস্তারিত
</a>

</div>

</div>

</div>

`;

    });

}

searchInput.addEventListener("keyup",()=>{

    const value = searchInput.value.toLowerCase();

    const filtered = doctors.filter(doctor=>

        doctor.name.toLowerCase().includes(value) ||

        doctor.speciality.toLowerCase().includes(value) ||

        doctor.hospital.toLowerCase().includes(value)

    );

    showDoctors(filtered);

});