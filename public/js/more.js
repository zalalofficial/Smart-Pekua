// =========================
// Smart Pekua - More Page
// =========================


// =========================
// Share App
// =========================

const shareBtn = document.getElementById("shareBtn");

if (shareBtn) {
    shareBtn.addEventListener("click", async () => {

        if (navigator.share) {

            try {

                await navigator.share({
                    title: "Smart Pekua",
                    text: "Smart Pekua অ্যাপ ব্যবহার করুন।",
                    url: window.location.origin
                });

            } catch (e) {}

        } else {

            alert("আপনার ব্রাউজারে Share সাপোর্ট করে না।");

        }

    });
}


// =========================
// Google Map
// =========================

const mapBtn = document.getElementById("mapBtn");

if (mapBtn) {
    mapBtn.addEventListener("click", () => {

        window.open(
            "https://maps.google.com/?q=Pekua,Cox's Bazar",
            "_blank"
        );

    });
}


// =========================

const emergencyBtn = document.getElementById("emergencyBtn");

if (emergencyBtn) {
    emergencyBtn.addEventListener("click", () => {

        alert(

`📢 জরুরি নম্বর

🚓 পুলিশ : 999

🚑 অ্যাম্বুলেন্স : 999

🚒 ফায়ার সার্ভিস : 999

🏥 উপজেলা স্বাস্থ্য কমপ্লেক্স

☎ তথ্য পরে যুক্ত করা হবে`

        );

    });
}


// =========================
// Recent
// =========================

const recentBtn = document.getElementById("recentBtn");

if (recentBtn) {
    recentBtn.addEventListener("click", () => {

        alert("🕘 সম্প্রতি দেখা তথ্য শীঘ্রই যুক্ত করা হবে।");

    });
}


// =========================
// Rating
// =========================

const ratingBtn = document.getElementById("ratingBtn");

if (ratingBtn) {
    ratingBtn.addEventListener("click", () => {

        alert(
            "⭐ Play Store-এ প্রকাশ করার পর এখানে Rating দেওয়ার সুবিধা যুক্ত হবে।"
        );

    });
}

// ======================================================
// আজকের তথ্য
// ======================================================

const todayItems = document.querySelectorAll(".today-item");

const PEKUA_LAT = 21.81242;
const PEKUA_LNG = 91.96484;


// ======================================================
// নামাজের সময় মেলানোর সেটিং
// ------------------------------------------------------
// স্থানীয় মসজিদ / ইসলামিক ফাউন্ডেশনের সময়সূচির সাথে
// কোনো ওয়াক্ত কয়েক মিনিট এদিক-ওদিক হলে এখানে মিনিট বসান।
// (+ মানে দেরি করা, - মানে আগে আনা)
// ======================================================

const PRAYER_TUNE = {
    Imsak: 0,
    Fajr: 0,
    Sunrise: 0,
    Dhuhr: 0,
    Asr: 0,
    Maghrib: 0,
    Sunset: 0,
    Isha: 0,
    Midnight: 0
};


// =========================
// ঢাকার সময় অনুযায়ী আজকের তারিখ
// (ফোনের টাইমজোন ভুল থাকলেও তারিখ ঠিক থাকবে)
// =========================

function getDhakaDate() {

    return new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Dhaka",
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    })
        .format(new Date())
        .replace(/\//g, "-");   // 21-09-2026

}


// =========================
// Weather
// =========================

async function loadTodayWeather() {

    if (!todayItems[0]) return;

    const box = todayItems[0];
    const CACHE_KEY = "smartPekuaWeather";

    function render(text) {
        box.innerHTML = `
            🌦️ <strong>আবহাওয়া</strong>
            <small>${text}</small>
        `;
    }

    render("লোড হচ্ছে...");

    const url =
        `https://api.open-meteo.com/v1/forecast` +
        `?latitude=${PEKUA_LAT}` +
        `&longitude=${PEKUA_LNG}` +
        `&current=temperature_2m,apparent_temperature,weather_code` +
        `&timezone=Asia%2FDhaka`;

    let lastError = null;

    // সর্বোচ্চ ৩ বার চেষ্টা করবে
    for (let attempt = 1; attempt <= 3; attempt++) {

        try {

            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 8000);

            const response = await fetch(url, { signal: controller.signal });

            clearTimeout(timer);

            if (!response.ok) {
                throw new Error("HTTP " + response.status);
            }

            const data = await response.json();

            if (!data.current) {
                throw new Error("current তথ্য নেই");
            }

            const current = data.current;

            const text =
                `${getWeatherText(current.weather_code)} • ` +
                `${Math.round(current.temperature_2m)}°C • ` +
                `অনুভূত ${Math.round(current.apparent_temperature)}°C`;

            // পরে নেট না থাকলে দেখানোর জন্য সেভ রাখা
            try {
                localStorage.setItem(CACHE_KEY, JSON.stringify({ text }));
            } catch (e) {}

            render(text);

            return;

        } catch (error) {

            lastError = error;

            console.error(`Weather Error (চেষ্টা ${attempt}):`, error);

            if (attempt < 3) {
                await new Promise(r => setTimeout(r, 1500 * attempt));
            }

        }

    }

    // ৩ বারই ব্যর্থ হলে আগের সেভ করা তথ্য দেখাবে
    try {

        const cached = JSON.parse(localStorage.getItem(CACHE_KEY));

        if (cached && cached.text) {
            render(`${cached.text} (আগের তথ্য)`);
            return;
        }

    } catch (e) {}

    // কারণসহ error দেখাচ্ছে (ঠিক হয়ে গেলে ${...} অংশটা মুছে দিতে পারেন)
    render(`তথ্য পাওয়া যাচ্ছে না (${lastError ? lastError.message : "অজানা"})`);

}


// =========================
// Weather Code
// =========================

function getWeatherText(code) {

    const weather = {

        0: "পরিষ্কার আকাশ",

        1: "প্রধানত পরিষ্কার",
        2: "আংশিক মেঘলা",
        3: "মেঘলা",

        45: "কুয়াশা",
        48: "কুয়াশা",

        51: "হালকা গুঁড়ি বৃষ্টি",
        53: "মাঝারি গুঁড়ি বৃষ্টি",
        55: "ঘন গুঁড়ি বৃষ্টি",
        56: "হালকা হিমশীতল গুঁড়ি বৃষ্টি",
        57: "ঘন হিমশীতল গুঁড়ি বৃষ্টি",

        61: "হালকা বৃষ্টি",
        63: "মাঝারি বৃষ্টি",
        65: "ভারী বৃষ্টি",
        66: "হালকা হিমশীতল বৃষ্টি",
        67: "ভারী হিমশীতল বৃষ্টি",

        71: "হালকা তুষার",
        73: "মাঝারি তুষার",
        75: "ভারী তুষার",
        77: "তুষারকণা",

        80: "হালকা বৃষ্টির ঝাপটা",
        81: "মাঝারি বৃষ্টির ঝাপটা",
        82: "ভারী বৃষ্টির ঝাপটা",

        85: "হালকা তুষারপাতের ঝাপটা",
        86: "ভারী তুষারপাতের ঝাপটা",

        95: "বজ্রসহ বৃষ্টি",
        96: "বজ্রসহ শিলাবৃষ্টি",
        99: "বজ্রসহ ভারী শিলাবৃষ্টি"

    };

    return weather[code] || "আবহাওয়া";
}


// =========================
// Prayer Times
// =========================

async function loadPrayerTimes() {

    if (!todayItems[1]) return;

    todayItems[1].innerHTML = `
        🕌 <strong>নামাজের সময়</strong>
        <small>লোড হচ্ছে...</small>
    `;

    try {

        const date = getDhakaDate();

        // Aladhan এর tune ক্রম: Imsak,Fajr,Sunrise,Dhuhr,Asr,Maghrib,Sunset,Isha,Midnight
        const tune = [
            PRAYER_TUNE.Imsak,
            PRAYER_TUNE.Fajr,
            PRAYER_TUNE.Sunrise,
            PRAYER_TUNE.Dhuhr,
            PRAYER_TUNE.Asr,
            PRAYER_TUNE.Maghrib,
            PRAYER_TUNE.Sunset,
            PRAYER_TUNE.Isha,
            PRAYER_TUNE.Midnight
        ].join(",");

        const url =
            `https://api.aladhan.com/v1/timings/${date}` +
            `?latitude=${PEKUA_LAT}` +
            `&longitude=${PEKUA_LNG}` +
            `&method=1` +          // Karachi (বাংলাদেশে প্রচলিত)
            `&school=1` +          // হানাফি আছর
            `&tune=${tune}` +
            `&timezonestring=Asia%2FDhaka`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Prayer API Error");
        }

        const data = await response.json();

        const timings = data.data.timings;

        todayItems[1].innerHTML = `
            🕌 <strong>নামাজের সময়</strong>
            <small>
                ফজর ${formatTime(timings.Fajr)}
                • যোহর ${formatTime(timings.Dhuhr)}
                • আছর ${formatTime(timings.Asr)}
                • মাগরিব ${formatTime(timings.Maghrib)}
                • এশা ${formatTime(timings.Isha)}
            </small>
        `;

    } catch (error) {

        console.error("Prayer Times Error:", error);

        todayItems[1].innerHTML = `
            🕌 <strong>নামাজের সময়</strong>
            <small>তথ্য পাওয়া যাচ্ছে না</small>
        `;

    }
}


// =========================
// Time Format
// "05:12" বা "05:12 (+06)" দুটোই সামলাবে
// =========================

function formatTime(time) {

    if (!time) return "--";

    const match = String(time).match(/(\d{1,2}):(\d{2})/);

    if (!match) return "--";

    let hour = parseInt(match[1], 10);
    const minute = match[2];

    const period = hour >= 12 ? "PM" : "AM";

    hour = hour % 12;

    if (hour === 0) {
        hour = 12;
    }

    return `${hour}:${minute} ${period}`;

}


// =========================
// Live Clock (ঢাকার সময়)
// =========================

function startLiveClock() {

    const first = todayItems[0];

    if (!first || !first.parentNode) return;

    // আজকের তথ্যের সবার আগে একটি নতুন আইটেম বসবে
    const clock = document.createElement(first.tagName);

    clock.className = first.className + " today-clock";

    first.parentNode.insertBefore(clock, first);


    const timeFormat = new Intl.DateTimeFormat("bn-BD", {
        timeZone: "Asia/Dhaka",
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
    });

    const dateFormat = new Intl.DateTimeFormat("bn-BD", {
        timeZone: "Asia/Dhaka",
        weekday: "long",
        day: "numeric",
        month: "long"
    });

    let lastDate = getDhakaDate();

    function tick() {

        const now = new Date();

        clock.innerHTML = `
            🕒 <strong>${timeFormat.format(now)}</strong>
            <small>${dateFormat.format(now)}</small>
        `;

        // রাত ১২টা পার হলে নামাজের সময় নতুন দিনের জন্য আবার আনবে
        const today = getDhakaDate();

        if (today !== lastDate) {
            lastDate = today;
            loadPrayerTimes();
        }

    }

    tick();

    setInterval(tick, 1000);

}


// =========================
// Emergency Announcement
// =========================

function loadEmergencyAnnouncement() {

    if (!todayItems[2]) return;

    todayItems[2].innerHTML = `
        ⚡ <strong>জরুরি ঘোষণা</strong>
        <small>বর্তমানে কোনো সক্রিয় ঘোষণা নেই</small>
    `;

}


// =========================
// Emergency Blood Need
// =========================

function loadBloodEmergency() {

    if (!todayItems[3]) return;

    todayItems[3].innerHTML = `
        🩸 <strong>জরুরি রক্তের প্রয়োজন</strong>
        <small>বর্তমানে কোনো জরুরি রক্তের প্রয়োজন নেই</small>
    `;

}


// ======================================================
// আজকের তথ্য চালু করা
// ======================================================

startLiveClock();
loadTodayWeather();
loadPrayerTimes();
loadEmergencyAnnouncement();
loadBloodEmergency();
