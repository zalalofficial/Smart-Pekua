// ===============================
// Smart Pekua - Global Theme
// ===============================

const savedTheme = localStorage.getItem("theme");

if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
}


// Dark Mode Toggle
const darkModeBtn = document.getElementById("darkModeBtn");

if (darkModeBtn) {

    darkModeBtn.addEventListener("click", function(e) {

        e.preventDefault();

        document.body.classList.toggle("dark-mode");

        const isDark =
            document.body.classList.contains("dark-mode");

        localStorage.setItem(
            "theme",
            isDark ? "dark" : "light"
        );

    });

}
// অ্যাপের ভেতরের ব্রাউজার ও pull-to-refresh লোড
if (!document.querySelector('script[src$="app-shell.js"]')) {
    const shell = document.createElement("script");
    shell.src = "js/app-shell.js";
    document.head.appendChild(shell);
}
