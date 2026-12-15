
// =========================================
// SMART PEKUA - DONATE SYSTEM
// =========================================

"use strict";

// =========================================
// COPY PAYMENT NUMBER
// =========================================

function copyNumber(button) {

    const card = button.closest(".payment-card");

    if (!card) {
        showToast("❌ নম্বর পাওয়া যায়নি");
        return;
    }

    const numberElement = card.querySelector(".donate-number");

    if (!numberElement) {
        showToast("❌ নম্বর পাওয়া যায়নি");
        return;
    }

    const number = numberElement.textContent.trim();

    if (!number) {
        showToast("❌ নম্বর পাওয়া যায়নি");
        return;
    }

    if (navigator.clipboard && window.isSecureContext) {

        navigator.clipboard.writeText(number)
            .then(() => {
                showToast("✅ " + number + " কপি হয়েছে");
            })
            .catch(() => {
                fallbackCopy(number);
            });

    } else {

        fallbackCopy(number);

    }

}

// =========================================
// FALLBACK COPY
// =========================================

function fallbackCopy(number) {

    const temp = document.createElement("textarea");

    temp.value = number;
    temp.style.position = "fixed";
    temp.style.opacity = "0";

    document.body.appendChild(temp);

    temp.select();
    temp.setSelectionRange(0, 99999);

    try {

        const success = document.execCommand("copy");

        if (success) {
            showToast("✅ " + number + " কপি হয়েছে");
        } else {
            showToast("❌ কপি করা যায়নি");
        }

    } catch (error) {

        showToast("❌ কপি করা যায়নি");

    }

    document.body.removeChild(temp);

}

// =========================================
// TOAST MESSAGE
// =========================================

function showToast(message) {

    const toast = document.getElementById("toast");

    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(window.donateToastTimer);

    window.donateToastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2200);

}

// =========================================
// QR CODE PREVIEW
// =========================================

function openQR(src) {

    const preview = document.getElementById("qrPreview");
    const image = document.getElementById("previewImage");

    if (!preview || !image) return;

    image.src = src;
    preview.style.display = "flex";

}

// =========================================
// CLOSE QR PREVIEW
// =========================================

function closeQR() {

    const preview = document.getElementById("qrPreview");

    if (!preview) return;

    preview.style.display = "none";

}
