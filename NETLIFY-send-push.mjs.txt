
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { getMessaging } from "firebase-admin/messaging";

const PROJECT_ID = "smart-pekua-abb44";
const ADMIN_EMAILS = new Set(["jkrrony77@gmail.com"]);
const DEFAULT_SITE_URL = "https://smartpekua.netlify.app";
const recentSends = new Map();

function getAdminApp() {
  const existing = getApps().find(
    (app) => app.name === "smart-pekua-netlify-admin"
  );
  if (existing) return existing;

  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!raw) {
    throw new Error("Netlify environment variable FIREBASE_SERVICE_ACCOUNT_JSON সেট করা হয়নি।");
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

function cleanInternalPath(value) {
  const path = cleanText(value, 300) || "/notifications.html";

  if (
    !path.startsWith("/") ||
    path.startsWith("//") ||
    path.includes("\\") ||
    /[\r\n]/.test(path)
  ) {
    throw new Error("লিংকটি সঠিক নয়। সাইটের ভেতরের path দিন।");
  }

  return path;
}

export default async function handler(request, context) {
  const origin = request.headers.get("origin") || "";
  const allowedOrigin = (
    process.env.PUBLIC_SITE_URL || DEFAULT_SITE_URL
  ).replace(/\/$/, "");

  if (origin !== allowedOrigin) {
    return jsonResponse(403, {
      success: false,
      message: "এই ওয়েবসাইট থেকে অনুরোধ অনুমোদিত নয়।"
    }, allowedOrigin);
  }

  if (request.method === "OPTIONS") {
    return jsonResponse(200, { success: true }, allowedOrigin);
  }

  if (request.method !== "POST") {
    return jsonResponse(405, {
      success: false,
      message: "শুধু POST request গ্রহণযোগ্য।"
    }, allowedOrigin);
  }

  let db;
  let noticeRef;

  try {
    const authorization = request.headers.get("authorization") || "";
    const match = authorization.match(/^Bearer\s+(.+)$/i);

    if (!match) {
      return jsonResponse(401, {
        success: false,
        message: "অ্যাডমিন লগইন প্রয়োজন।"
      }, allowedOrigin);
    }

    const app = getAdminApp();

    const decoded = await getAuth(app).verifyIdToken(match[1], true);
    const email = String(decoded.email || "").toLowerCase();

    if (!ADMIN_EMAILS.has(email)) {
      return jsonResponse(403, {
        success: false,
        message: "এই অ্যাকাউন্টের নোটিফিকেশন পাঠানোর অনুমতি নেই।"
      }, allowedOrigin);
    }

    let input;

    try {
      input = await request.json();
    } catch {
      return jsonResponse(400, {
        success: false,
        message: "অনুরোধের তথ্য সঠিক JSON নয়।"
      }, allowedOrigin);
    }

    const title = cleanText(input.title, 80);
    const body = cleanText(input.body, 240);
    const targetUrl = cleanInternalPath(input.url);

    if (!title || !body) {
      return jsonResponse(400, {
        success: false,
        message: "শিরোনাম ও বার্তা লিখুন।"
      }, allowedOrigin);
    }

    db = getFirestore(app);

    const lastSendAt = recentSends.get(decoded.uid) || 0;

    if (Date.now() - lastSendAt < 15000) {
      return jsonResponse(429, {
        success: false,
        message: "একটু অপেক্ষা করে আবার চেষ্টা করুন।"
      }, allowedOrigin);
    }

    recentSends.set(decoded.uid, Date.now());

    // Create notification record BEFORE sending push.
    noticeRef = db.collection("notifications").doc();

    const notificationUrl =
      `/notifications.html?id=${encodeURIComponent(noticeRef.id)}`;

    await noticeRef.set({
      title,
      body,
      url: notificationUrl,
      targetUrl,
      createdAt: FieldValue.serverTimestamp(),
      createdBy: email,
      pushStatus: "sending",
      tokenCount: 0,
      pushSuccessCount: 0,
      pushFailureCount: 0
    });

    // Read active registered devices.
    const tokenSnapshot = await db
      .collection("push_notification_tokens")
      .where("active", "==", true)
      .get();

    const tokenEntries = tokenSnapshot.docs
      .map((doc) => ({
        token: doc.data().token,
        key: doc.id
      }))
      .filter(
        (entry) =>
          typeof entry.token === "string" &&
          entry.token.length > 20
      );

    const siteUrl = (
      process.env.PUBLIC_SITE_URL || DEFAULT_SITE_URL
    ).replace(/\/$/, "");

    let successCount = 0;
    let failureCount = 0;
    const staleRefs = [];

    for (let index = 0; index < tokenEntries.length; index += 500) {
      const batch = tokenEntries.slice(index, index + 500);

      const result = await getMessaging(app).sendEachForMulticast({
        tokens: batch.map((entry) => entry.token),

        notification: {
          title,
          body
        },

        data: {
          title,
          body,
          url: notificationUrl,
          notificationId: noticeRef.id,
          targetUrl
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
            link: `${siteUrl}${notificationUrl}`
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

    // Deactivate invalid tokens.
    if (staleRefs.length) {
      const batch = db.batch();

      staleRefs.forEach((key) => {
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

    // Update delivery report.
    await noticeRef.update({
      pushStatus: tokenEntries.length
        ? (failureCount === 0 ? "sent" : successCount > 0 ? "partial" : "failed")
        : "no_devices",

      tokenCount: tokenEntries.length,
      pushSuccessCount: successCount,
      pushFailureCount: failureCount,
      removedInvalidTokens: staleRefs.length,
      sentAt: FieldValue.serverTimestamp()
    });

    return jsonResponse(200, {
      success: true,
      notificationId: noticeRef.id,
      tokenCount: tokenEntries.length,
      successCount,
      failureCount,
      removedInvalidTokens: staleRefs.length,
      message: tokenEntries.length
        ? "নোটিফিকেশন পাঠানোর কাজ শেষ হয়েছে।"
        : "বার্তাটি সংরক্ষিত হয়েছে; কোনো ডিভাইস এখনো Push চালু করেনি।"
    }, allowedOrigin);

  } catch (error) {
    console.error("Smart Pekua send-push error:", error);

    if (db && noticeRef) {
      try {
        await noticeRef.update({
          pushStatus: "failed",
          errorAt: FieldValue.serverTimestamp()
        });
      } catch (updateError) {
        console.error("Notification status update failed:", updateError);
      }
    }

    return jsonResponse(Number(error.statusCode) || 500, {
      success: false,
      message:
        error.message?.includes("FIREBASE_SERVICE_ACCOUNT_JSON") ||
        error.message?.includes("Service account JSON")
          ? error.message
          : "সার্ভার থেকে নোটিফিকেশন পাঠানো যায়নি। Netlify Functions runtime ও Firebase service account সেটিং পরীক্ষা করুন।"
    }, allowedOrigin);
  }
}
