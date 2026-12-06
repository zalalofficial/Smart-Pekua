SMART PEKUA — Android FCM Build Kit (Capacitor 7)

এই ZIP-এর উদ্দেশ্য
- Android APK-তে native Firebase Cloud Messaging (FCM) যুক্ত করা।
- আগের Web/PWA push script অপরিবর্তিত রাখা।
- বর্তমান Admin Panel-এর send-push ব্যবস্থার সঙ্গে Android token যুক্ত করা।
- GitHub Actions-এ APK build করা।

গুরুত্বপূর্ণ: এই কিট এখনো Netlify-তে deploy করা হয়নি এবং APK-ও বাস্তব ফোনে পরীক্ষা করা হয়নি।
এখনই Netlify-তে বা main branch-এ কিছু পরিবর্তন করবেন না।

GitHub branch
শুধু `android-fcm` branch ব্যবহার করুন। Repository root-এ নিচের ফাইল/ফোল্ডারগুলো রাখুন:
- package.json
- capacitor.config.json
- google-services.json
- js/native-push.js
- scripts/prepare-android.mjs
- .github/workflows/build-android.yml

এই workflow আপনার GitHub Release-এর source archive থেকে `SmartPekua/public/`-কে `www/` বানায়।
এটি আসল ZIP কাঠামোর সঙ্গে মেলানো হয়েছে; `SmartPekua/index.html` ধরে নেয় না।

প্রথমে যা করবে
1. GitHub repository খুলে `android-fcm` branch নির্বাচন করো।
2. এই ZIP Extract করো।
3. ZIP-এর `smartpekua-android-fcm-kit` ফোল্ডারের ভেতরের সব ফাইল/ফোল্ডার branch-এর root-এ upload করো।
4. `google-services.json`-ও root-এ upload করো।
5. এখনই Actions workflow চালাবে না; আগে আমাকে screenshot দেখাবে।

Netlify Function পরিবর্তন — এখনই নয়
এই কিটে `NETLIFY-register-push-token.mjs.txt` এবং `NETLIFY-send-push.mjs.txt` আছে।
এগুলো পরবর্তী ধাপে বর্তমান Netlify Functions-এর সঙ্গে মিলিয়ে deploy করতে হবে।
- Register function: বর্তমান Web/PWA App Check বজায় রেখে Android App Check গ্রহণ করে।
- Android WebView-এর Capacitor default origin `http://localhost` ব্যবহার করা হয়েছে।
- Send function: Android notification channel `smart-pekua-updates` যুক্ত করে এবং Web/PWA payload রাখে।
এই source-গুলো deploy করার আগে বর্তমান Netlify function code-এর সঙ্গে যাচাই করতে হবে। কোনো Service Account private key এই ZIP-এ নেই।

Firebase App Check / Play Integrity
Android App Check-এর Play Integrity provider ব্যবহার করা হয়েছে। Firebase-এর অফিসিয়াল নির্দেশনা অনুযায়ী Play Integrity-এর জন্য Android app-টি App Check-এ register করতে হবে এবং signing certificate-এর SHA-256 fingerprint দিতে হবে। বাইরে থেকে APK বিতরণ করলে Play-recognized ও License বাধ্যতামূলক না রেখে উপযুক্ত device integrity policy বেছে নিতে হবে।
Official guide:
https://firebase.google.com/docs/app-check/android/play-integrity-provider

Signing সতর্কতা
GitHub Actions-এর সাধারণ debug signing key প্রতিটি clean runner-এ বদলে যেতে পারে। তাই প্রথম APK-কে production-ready ধরে নেবেন না। স্থায়ী signing key/keystore নিরাপদভাবে GitHub Secrets-এ সংরক্ষণ করে পরবর্তী release build স্থির করতে হবে। কোনো keystore বা private signing key public repository-তে upload করবেন না।

Build
শাখায় ফাইলগুলো upload ও Firebase/Netlify configuration সম্পন্ন হওয়ার পর:
GitHub → Actions → Build Smart Pekua Android APK → Run workflow
সফল হলে `Smart-Pekua-Android-debug` artifact পাওয়া যাবে।

পরীক্ষা
- APK install করে notification permission Allow দিতে হবে।
- অ্যাপ একবার খুলে FCM token register হতে দিতে হবে।
- Admin Panel থেকে test notification পাঠাতে হবে।
- অ্যাপ background ও বন্ধ অবস্থায় notification bar-এ আসে কি না পরীক্ষা করতে হবে।

পুরোনো HopWeb APK
নতুন APK-এর signing key আলাদা হলে পুরোনো APK-এর ওপর update install নাও হতে পারে।
পুরোনো APK uninstall করার আগে local-only data backup করুন।
