
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { getMessaging } from "firebase-admin/messaging";

const PROJECT_ID = "smart-pekua-abb44";
const DEFAULT_SITE_URL = "https://smartpekua.netlify.app";
const recentSends = new Map();

const ALLOWED_TYPES = new Set([
  "general",
  "emergency",
  "lost_found",
  "blood_request",
  "app_update",
  "awareness",
  "other"
]);

function getAdminApp() {
  const existing = getApps().find(
    app => app.name === "smart-pekua-netlify-admin"
  );

  if (existing) return existing;

  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

  if (!raw) {
    throw new Error(
      "Netlify environment variable FIREBASE_SERVICE_ACCOUNT_JSON সেট করা হয়নি।"
    );
  }

  let serviceAccount;

  try {
    serviceAccount = JSON.parse(raw);
  } catch {
    throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON সঠিক JSON নয়।");
  }

  if (serviceAccount.project_id !== PROJECT_ID) {
    throw new Error("Service account JSON ভুল Firebase project-এর।");
  }

  return initializeApp(
    {
      credential: cert(serviceAccount),
      projectId: PROJECT_ID
    },
    "smart-pekua-netlify-admin"
  );
}

function jsonResponse(status, payload, allowedOrigin) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": allowedOrigin,
      "Vary": "Origin",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization"
    }
  });
}

function cleanText(value, maxLength) {
  return String(value ?? "").trim().slice(0, maxLength);
}

function cleanTargetUrl(value) {
  const target = cleanText(value, 1000);

  if (!target) return "";

  if (
    target.startsWith("/") &&
    !target.startsWith("//") &&
    !target.includes("\\") &&
    !/[\r\n]/.test(target)
  ) {
    return target;
  }

  try {
    const parsed = new URL(target);

    if (parsed.protocol !== "https:") {
      throw new Error();
    }

    return parsed.href;
  } catch {
    throw new Error(
      "লিংক সঠিক নয়। সাইটের path অথবা HTTPS লিংক দিন।"
    );
  }
}

function cleanPhone(value) {
  const phone = cleanText(value, 20);

  if (!/^[0-9+()\-\s]{7,20}$/.test(phone)) {
    throw new Error("যোগাযোগের মোবাইল নম্বর সঠিক নয়।");
  }

  return phone;
}

function requireDetailsObject(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("বিজ্ঞপ্তির অতিরিক্ত তথ্য সঠিক নয়।");
  }

  return value;
}


/* =====================================
   BLOOD REQUEST
===================================== */

function cleanBloodRequest(value) {
  const data = requireDetailsObject(value);

  const allowedGroups = new Set([
    "A+", "A-",
    "B+", "B-",
    "AB+", "AB-",
    "O+", "O-"
  ]);

  const bloodGroup = cleanText(data.bloodGroup, 3).toUpperCase();
  const units = Number(data.units);
  const patientName = cleanText(data.patientName, 100);

  // Support both old and new field names.
  const hospital = cleanText(
    data.hospitalName ?? data.hospital,
    200
  );

  const contactPhone = cleanPhone(data.contactPhone);

  if (!allowedGroups.has(bloodGroup)) {
    throw new Error("রক্তের গ্রুপ সঠিকভাবে নির্বাচন করুন।");
  }

  if (!Number.isInteger(units) || units < 1 || units > 50) {
    throw new Error("রক্তের ব্যাগের সংখ্যা সঠিক নয়।");
  }

  if (!patientName || !hospital) {
    throw new Error("রোগীর নাম ও হাসপাতালের তথ্য পূরণ করুন।");
  }

  return {
    bloodGroup,
    units,
    patientName,
    hospitalName: hospital,
    contactPhone
  };
}


/* =====================================
   EMERGENCY NOTICE
===================================== */

function cleanEmergencyDetails(value) {
  const data = requireDetailsObject(value);

  const location = cleanText(data.location, 200);
  const contactPhone = cleanPhone(data.contactPhone);

  if (!location) {
    throw new Error("জরুরি ঘটনার স্থান লিখুন।");
  }

  return {
    location,
    contactPhone
  };
}


/* =====================================
   LOST AND FOUND
===================================== */

function cleanLostFoundDetails(value) {
  const data = requireDetailsObject(value);

  const status = cleanText(data.status, 30);
  const item = cleanText(data.item, 150);
  const location = cleanText(data.location, 200);
  const contactPhone = cleanPhone(data.contactPhone);

  if (!["হারানো", "পাওয়া গেছে"].includes(status)) {
    throw new Error("হারানো অথবা পাওয়া গেছে নির্বাচন করুন।");
  }

  if (!item || !location) {
    throw new Error("হারানো/পাওয়া বিষয় ও স্থান লিখুন।");
  }

  return {
    status,
    item,
    location,
    contactPhone
  };
}


/* =====================================
   APP UPDATE
===================================== */

function cleanAppUpdateDetails(value) {
  const data = requireDetailsObject(value);

  const appVersion = cleanText(data.appVersion, 30);
  const updateNotes = cleanText(data.updateNotes, 500);
  const updateUrl = cleanTargetUrl(data.updateUrl);

  if (!appVersion || !updateUrl || !updateUrl.startsWith("https://")) {
    throw new Error("অ্যাপ ভার্সন ও সঠিক HTTPS APK লিংক প্রয়োজন।");
  }

  return {
    appVersion,
    updateNotes,
    updateUrl
  };
}


/* =====================================
   CATEGORY DETAILS
===================================== */

function cleanNotificationDetails(type, input) {
  const source = input.details || (
    type === "blood_request" ? input.bloodRequest : {}
  );

  switch (type) {
    case "blood_request":
      return cleanBloodRequest(source);

    case "emergency":
      return cleanEmergencyDetails(source);

    case "lost_found":
      return cleanLostFoundDetails(source);

    case "app_update":
      return cleanAppUpdateDetails(source);

    case "general":
    case "awareness":
    case "other":
      return {};

    default:
      throw new Error("নোটিফিকেশনের ক্যাটাগরি সঠিক নয়।");
  }
}


/* =====================================
   MAIN HANDLER
===================================== */

export default async function handler(request, context) {
  const origin = request.headers.get("origin") || "";

  const siteOrigin = (
    process.env.PUBLIC_SITE_URL || DEFAULT_SITE_URL
  ).replace(/\/$/, "");

  // Exact origins only: public website + Capacitor Android WebView.
  // Capacitor Android's default local origin is https://localhost.
  const allowedOrigins = new Set([
    siteOrigin,
    "https://localhost",
    "capacitor://localhost"
  ]);

  const responseOrigin = allowedOrigins.has(origin)
    ? origin
    : siteOrigin;

  if (!allowedOrigins.has(origin)) {
    return jsonResponse(
      403,
      {
        success: false,
        message: "এই অ্যাপ বা ওয়েবসাইট থেকে অনুরোধ অনুমোদিত নয়।"
      },
      responseOrigin
    );
  }

  if (request.method === "OPTIONS") {
    return jsonResponse(200, { success: true }, responseOrigin);
  }

  const allowedOrigin = responseOrigin;

  if (request.method !== "POST") {
    return jsonResponse(
      405,
      {
        success: false,
        message: "শুধু POST request গ্রহণযোগ্য।"
      },
      allowedOrigin
    );
  }

  try {
    /* AUTHENTICATION */

    const authorization =
      request.headers.get("authorization") || "";

    const match = authorization.match(/^Bearer\s+(.+)$/i);

    if (!match) {
      return jsonResponse(
        401,
        {
          success: false,
          message: "অ্যাডমিন লগইন প্রয়োজন।"
        },
        allowedOrigin
      );
    }

    const app = getAdminApp();

    const decoded = await getAuth(app).verifyIdToken(
      match[1],
      true
    );

    // SERVER-SIDE ADMIN ROLE CHECK
    // Use the same admins/{uid}.role contract as Admin Center.
    const db = getFirestore(app);

    const adminSnapshot = await db
      .collection("admins")
      .doc(decoded.uid)
      .get();

    if (
      !adminSnapshot.exists ||
      adminSnapshot.data()?.role !== "admin"
    ) {
      return jsonResponse(
        403,
        {
          success: false,
          message: "আপনার অ্যাডমিন অনুমতি নেই।"
        },
        allowedOrigin
      );
    }

    const email = String(decoded.email || "").toLowerCase();


    /* INPUT */

    let input;

    try {
      input = await request.json();
    } catch {
      return jsonResponse(
        400,
        {
          success: false,
          message: "অনুরোধের তথ্য সঠিক JSON নয়।"
        },
        allowedOrigin
      );
    }

    const title = cleanText(input.title, 80);
    const body = cleanText(input.body, 240);

    const type = cleanText(input.type || "general", 30);

    if (!title || !body) {
      return jsonResponse(
        400,
        {
          success: false,
          message: "শিরোনাম ও বার্তা লিখুন।"
        },
        allowedOrigin
      );
    }

    if (!ALLOWED_TYPES.has(type)) {
      return jsonResponse(
        400,
        {
          success: false,
          message: "নোটিফিকেশনের ক্যাটাগরি অনুমোদিত নয়।"
        },
        allowedOrigin
      );
    }

    const details = cleanNotificationDetails(type, input);

    let targetUrl = cleanTargetUrl(
      input.targetUrl ?? input.url ?? ""
    );

    // App update link is also the default notification link.
    if (type === "app_update" && !targetUrl) {
      targetUrl = details.updateUrl;
    }


    /* RATE LIMIT */

    const lastSendAt = recentSends.get(decoded.uid) || 0;

    if (Date.now() - lastSendAt < 15000) {
      return jsonResponse(
        429,
        {
          success: false,
          message: "একটু অপেক্ষা করে আবার চেষ্টা করুন।"
        },
        allowedOrigin
      );
    }

    recentSends.set(decoded.uid, Date.now());


    /* FIRESTORE */

    const siteUrl = (
      process.env.PUBLIC_SITE_URL || DEFAULT_SITE_URL
    ).replace(/\/$/, "");

    const noticeRef = db.collection("notifications").doc();

    const homeUrl =
      `${siteUrl}/?notificationId=${encodeURIComponent(noticeRef.id)}`;

    const notificationData = {
      title,
      body,
      type,
      details,
      url: homeUrl,
      targetUrl,
      status: "active",
      createdAt: FieldValue.serverTimestamp(),
      createdBy: email,
      pushSuccessCount: 0,
      pushFailureCount: 0
    };

    // Preserve compatibility with existing blood notification clients.
    if (type === "blood_request") {
      notificationData.bloodRequest = details;
    }

    await noticeRef.set(notificationData);


    /* ACTIVE DEVICE TOKENS */

    const tokenSnapshot = await db
      .collection("push_notification_tokens")
      .where("active", "==", true)
      .get();

    const tokenEntries = tokenSnapshot.docs
      .map(document => ({
        token: document.data().token,
        key: document.id
      }))
      .filter(entry =>
        typeof entry.token === "string" &&
        entry.token.length > 20
      );

    let successCount = 0;
    let failureCount = 0;

    const staleRefs = [];


    /* SEND FCM */

    for (let index = 0; index < tokenEntries.length; index += 500) {
      const batch = tokenEntries.slice(index, index + 500);

      const result = await getMessaging(app).sendEachForMulticast({
        tokens: batch.map(entry => entry.token),

        notification: {
          title,
          body
        },

        data: {
          title: String(title),
          body: String(body),
          url: String(homeUrl),
          notificationId: String(noticeRef.id),
          targetUrl: String(targetUrl),
          type: String(type)
        },

        android: {
          priority: "high",
          notification: {
            channelId: "smart-pekua-updates",
            sound: "default"
          }
        },

        webpush: {
          headers: {
            TTL: "86400"
          },
          notification: {
            icon: `${siteUrl}/images/icon-192.png`,
            badge: `${siteUrl}/images/icon-192.png`,
            tag: `smart-pekua-${noticeRef.id}`
          },
          fcmOptions: {
            link: homeUrl
          }
        }
      });

      successCount += result.successCount;
      failureCount += result.failureCount;

      result.responses.forEach((item, itemIndex) => {
        const code = item.error?.code || "";

        if (
          !item.success &&
          (
            code.includes("registration-token-not-registered") ||
            code.includes("invalid-registration-token")
          )
        ) {
          staleRefs.push(batch[itemIndex].key);
        }
      });
    }


    /* CLEAN INVALID TOKENS */

    if (staleRefs.length) {
      const batch = db.batch();

      staleRefs.forEach(key => {
        batch.set(
          db.collection("push_notification_tokens").doc(key),
          {
            active: false,
            token: ""
          },
          { merge: true }
        );
      });

      await batch.commit();
    }


    /* UPDATE DELIVERY COUNTS */

    await noticeRef.update({
      pushSuccessCount: successCount,
      pushFailureCount: failureCount
    });


    /* SUCCESS RESPONSE */

    return jsonResponse(
      200,
      {
        success: true,
        notificationId: noticeRef.id,
        tokenCount: tokenEntries.length,
        successCount,
        failureCount,
        removedInvalidTokens: staleRefs.length,
        message: tokenEntries.length
          ? "নোটিফিকেশন পাঠানোর কাজ শেষ হয়েছে।"
          : "বার্তাটি সংরক্ষিত হয়েছে; কোনো ডিভাইস এখনো Push চালু করেনি।"
      },
      allowedOrigin
    );

  } catch (error) {
    console.error("Smart Pekua send-push error:", error);

    const knownMessages = [
      "FIREBASE_SERVICE_ACCOUNT_JSON",
      "Service account JSON",
      "লিংক সঠিক নয়",
      "রক্তের",
      "ব্যাগের",
      "রোগীর",
      "যোগাযোগের",
      "জরুরি",
      "ঘটনার স্থান",
      "হারানো",
      "পাওয়া",
      "অ্যাপ ভার্সন",
      "নোটিফিকেশনের অতিরিক্ত তথ্য"
    ];

    const safeMessage = knownMessages.some(message =>
      error.message?.includes(message)
    )
      ? error.message
      : "সার্ভার থেকে নোটিফিকেশন পাঠানো যায়নি। Netlify Functions runtime ও Firebase service account সেটিং পরীক্ষা করুন।";

    return jsonResponse(
      Number(error.statusCode) || 500,
      {
        success: false,
        message: safeMessage
      },
      allowedOrigin
    );
  }
}
