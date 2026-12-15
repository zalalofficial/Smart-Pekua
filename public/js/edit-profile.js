
/* =====================================================
   SMART PEKUA
   Edit User Profile
   Firebase SDK 12.16.0
   Profile Information Management
===================================================== */

import {
    auth,
    db
} from "./firebase.js";

import {
    onAuthStateChanged,
    updateProfile
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

import {
    doc,
    getDoc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


/* ==============================
   HTML ELEMENTS
============================== */

const editProfilePhoto = document.getElementById("editProfilePhoto");
const editProfileEmail = document.getElementById("editProfileEmail");

const editProfileForm = document.getElementById("editProfileForm");

const editDisplayName = document.getElementById("editDisplayName");
const editPhone = document.getElementById("editPhone");
const editUnion = document.getElementById("editUnion");
const editAddress = document.getElementById("editAddress");
const editBio = document.getElementById("editBio");

const saveProfileBtn = document.getElementById("saveProfileBtn");
const editStatus = document.getElementById("editStatus");


/* ==============================
   DEFAULT PROFILE IMAGE
============================== */

const defaultAvatar =
"data:image/svg+xml;charset=UTF-8," +
encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<rect width="100" height="100" rx="50" fill="#e5f4eb"/>
<circle cx="50" cy="36" r="19" fill="#0b8a55"/>
<path d="M15 95c2-23 16-35 35-35s33 12 35 35" fill="#0b8a55"/>
</svg>
`);


/* ==============================
   STATUS MESSAGE
============================== */

function showStatus(message, type = "info") {

    if (!editStatus) return;

    editStatus.textContent = message;

    if (type === "success") {
        editStatus.style.color = "#087a45";
    } else if (type === "error") {
        editStatus.style.color = "#d32f2f";
    } else {
        editStatus.style.color = "#64756a";
    }
}


/* ==============================
   BUTTON CONTROL
============================== */

function setSaving(isSaving) {

    if (!saveProfileBtn) return;

    saveProfileBtn.disabled = isSaving;

    saveProfileBtn.textContent = isSaving
        ? "সংরক্ষণ হচ্ছে..."
        : "পরিবর্তন সংরক্ষণ করুন";
}


/* ==============================
   LOAD USER PROFILE
============================== */

async function loadUserProfile(user) {

    try {

        editProfileEmail.textContent =
            user.email || "ইমেইল পাওয়া যায়নি";

        editProfilePhoto.src =
            user.photoURL || defaultAvatar;

        editProfilePhoto.onerror = () => {
            editProfilePhoto.src = defaultAvatar;
        };

        editDisplayName.value =
            user.displayName || "";

        const profileRef = doc(
            db,
            "user_profiles",
            user.uid
        );

        const profileSnap = await getDoc(profileRef);

        if (profileSnap.exists()) {

            const profile = profileSnap.data();

            editDisplayName.value =
                profile.displayName || user.displayName || "";

            editPhone.value =
                profile.phone || "";

            editUnion.value =
                profile.union || "";

            editAddress.value =
                profile.address || "";

            editBio.value =
                profile.bio || "";

        }

        showStatus("আপনার প্রোফাইল তথ্য লোড হয়েছে।");

    } catch (error) {

        console.error("Profile Load Error:", error);

        showStatus(
            "প্রোফাইল তথ্য লোড করা যায়নি। আবার চেষ্টা করুন।",
            "error"
        );
    }
}


/* ==============================
   SAVE PROFILE
============================== */

if (editProfileForm) {

    editProfileForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const user = auth.currentUser;

        if (!user) {

            showStatus(
                "প্রথমে আপনার অ্যাকাউন্টে লগইন করুন।",
                "error"
            );

            return;
        }

        const displayName = editDisplayName.value.trim();
        const phone = editPhone.value.trim();
        const union = editUnion.value.trim();
        const address = editAddress.value.trim();
        const bio = editBio.value.trim();


        /* ==============================
           VALIDATION
        ============================== */

        if (displayName.length < 2 || displayName.length > 60) {

            showStatus(
                "নাম কমপক্ষে ২ এবং সর্বোচ্চ ৬০ অক্ষরের হতে হবে।",
                "error"
            );

            return;
        }

        if (phone.length > 20) {

            showStatus(
                "মোবাইল নম্বর সর্বোচ্চ ২০ অক্ষরের হতে পারবে।",
                "error"
            );

            return;
        }

        if (union.length > 100) {

            showStatus(
                "ইউনিয়নের নাম সর্বোচ্চ ১০০ অক্ষরের হতে পারবে।",
                "error"
            );

            return;
        }

        if (address.length > 200) {

            showStatus(
                "ঠিকানা সর্বোচ্চ ২০০ অক্ষরের হতে পারবে।",
                "error"
            );

            return;
        }

        if (bio.length > 300) {

            showStatus(
                "নিজের সম্পর্কে লেখা সর্বোচ্চ ৩০০ অক্ষরের হতে পারবে।",
                "error"
            );

            return;
        }


        try {

            setSaving(true);

            showStatus("আপনার তথ্য সংরক্ষণ করা হচ্ছে...");


            /* UPDATE FIREBASE AUTH NAME */

            if (user.displayName !== displayName) {

                await updateProfile(user, {
                    displayName: displayName
                });

            }


            /* GET LOGIN PROVIDER */

            const provider =
                user.providerData?.[0]?.providerId || "unknown";


            /* SAVE FIRESTORE PROFILE */

            const profileRef = doc(
                db,
                "user_profiles",
                user.uid
            );

            await setDoc(profileRef, {

                uid: user.uid,

                displayName: displayName,

                email: user.email || "",

                photoURL: user.photoURL || "",

                provider: provider,

                phone: phone,

                union: union,

                address: address,

                bio: bio,

                updatedAt: serverTimestamp()

            }, {
                merge: true
            });


            showStatus(
                "আপনার প্রোফাইল সফলভাবে সংরক্ষণ হয়েছে।",
                "success"
            );


        } catch (error) {

            console.error("Profile Save Error:", error);

            showStatus(
                "তথ্য সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।",
                "error"
            );

        } finally {

            setSaving(false);

        }

    });

}


/* ==============================
   AUTHENTICATION CHECK
============================== */

onAuthStateChanged(auth, async (user) => {

    if (!user) {

        window.location.href = "account.html";

        return;
    }

    await loadUserProfile(user);

});
