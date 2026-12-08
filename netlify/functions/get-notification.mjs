
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const PROJECT_ID = "smart-pekua-abb44";

function getAdminApp() {
  const existing = getApps().find(
    (app) => app.name === "smart-pekua-notification-reader"
  );

  if (existing) return existing;

  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

  if (!raw) {
    throw new Error("Firebase service account configuration missing.");
  }

  const serviceAccount = JSON.parse(raw);

  if (serviceAccount.project_id !== PROJECT_ID) {
    throw new Error("Incorrect Firebase project.");
  }

  return initializeApp(
    {
      credential: cert(serviceAccount),
      projectId: PROJECT_ID
    },
    "smart-pekua-notification-reader"
  );
}

function respond(status, data) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "https://smartpekua.netlify.app",
      "X-Content-Type-Options": "nosniff"
    }
  });
}

export default async function handler(request) {
  if (request.method !== "GET") {
    return respond(405, {
      success: false,
      message: "শুধু GET request গ্রহণযোগ্য।"
    });
  }

  try {
    const id = new URL(request.url).searchParams.get("id");

    if (!id || !/^[a-zA-Z0-9_-]{10,150}$/.test(id)) {
      return respond(400, {
        success: false,
        message: "নোটিফিকেশন ID সঠিক নয়।"
      });
    }

    const app = getAdminApp();
    const db = getFirestore(app);

    const snapshot = await db
      .collection("notifications")
      .doc(id)
      .get();

    if (!snapshot.exists) {
      return respond(404, {
        success: false,
        message: "নোটিফিকেশন পাওয়া যায়নি।"
      });
    }

    const data = snapshot.data();

    return respond(200, {
      success: true,
      notification: {
        id: snapshot.id,
        title: data.title || "",
        body: data.body || "",
        createdAt: data.createdAt?.toDate
          ? data.createdAt.toDate().toISOString()
          : null,
        targetUrl: data.targetUrl || ""
      }
    });

  } catch (error) {
    console.error("Get notification error:", error);

    return respond(500, {
      success: false,
      message: "নোটিফিকেশন লোড করা যায়নি।"
    });
  }
}
