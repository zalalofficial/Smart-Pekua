/* =========================================
   SMART PEKUA
   Notification UI
========================================= */


/* =========================================
   Notification Button
========================================= */

const notifyButton =
    document.getElementById("notifyButton");


/* =========================================
   Update Notification Icon
========================================= */

function updateNotificationIcon() {

    if (!notifyButton) {
        return;
    }

    /*
       Smart Pekua APK Android WebView-এ
       Web Notification API ব্যবহার করে না।

       তাই এখানে Notification.permission
       চেক করা হচ্ছে না।
    */

    notifyButton.innerHTML = "🔔";

    notifyButton.title =
        "নোটিফিকেশন";

    notifyButton.setAttribute(
        "aria-label",
        "নোটিফিকেশন"
    );
}


/* =========================================
   Initialize
========================================= */

updateNotificationIcon();


/*
================================================
IMPORTANT

Bell Icon-এর click এখানে handle করা হচ্ছে না।

Notification Panel-এর existing JavaScript
Bell click handle করবে।

এতে Android WebView-এ:

❌ "এই ডিভাইসে Notification support নেই"

Alert আর আসবে না।

এবং Bell চাপলে সরাসরি Notification Panel
খুলবে।
================================================
*/