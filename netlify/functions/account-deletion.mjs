
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import {
    FieldValue,
    getFirestore
} from "firebase-admin/firestore";

const PROJECT_ID = "smart-pekua-abb44";
const DEFAULT_SITE_URL = "https://smartpekua.netlify.app";
const APP_NAME = "smart-pekua-netlify-admin";
const PROCESSING_TIMEOUT = 5 * 60 * 1000;


// =========================================
// FIREBASE ADMIN
// =========================================

function getAdminApp() {

    const existing = getApps().find(
        app => app.name === APP_NAME
    );

    if (existing) return existing;

    const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

    if (!raw) {
        throw new Error("Firebase service account সেট করা নেই।");
    }

    const serviceAccount = JSON.parse(raw);

    if (serviceAccount.project_id !== PROJECT_ID) {
        throw new Error("ভুল Firebase project-এর service account।");
    }

    return initializeApp({
        credential: cert(serviceAccount),
        projectId: PROJECT_ID
    }, APP_NAME);
}


// =========================================
// RESPONSE
// =========================================

function response(status, data, origin) {

    return new Response(JSON.stringify(data), {
        status,
        headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store",
            "Access-Control-Allow-Origin": origin,
            "Vary": "Origin",
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type, Authorization"
        }
    });

}


// =========================================
// MAIN HANDLER
// =========================================

export default async function handler(request) {

    const siteOrigin = new URL(
        (process.env.PUBLIC_SITE_URL || DEFAULT_SITE_URL)
            .replace(/\/$/, "")
    ).origin;

    const origin = request.headers.get("origin") || "";

    if (origin !== siteOrigin) {
        return response(403, {
            success: false,
            message: "এই উৎস থেকে অনুরোধ অনুমোদিত নয়।"
        }, siteOrigin);
    }

    if (request.method === "OPTIONS") {
        return response(200, { success: true }, siteOrigin);
    }

    if (request.method !== "POST") {
        return response(405, {
            success: false,
            message: "শুধু POST request গ্রহণযোগ্য।"
        }, siteOrigin);
    }

    try {

        // AUTHENTICATION

        const authorization =
            request.headers.get("authorization") || "";

        const match = authorization.match(/^Bearer\s+(.+)$/i);

        if (!match) {
            return response(401, {
                success: false,
                message: "অ্যাডমিন লগইন প্রয়োজন।"
            }, siteOrigin);
        }

        const app = getAdminApp();
        const auth = getAuth(app);
        const db = getFirestore(app);

        const decoded = await auth.verifyIdToken(
            match[1],
            true
        );

        // ADMIN ROLE CHECK

        const adminSnapshot = await db
            .collection("admins")
            .doc(decoded.uid)
            .get();

        if (
            !adminSnapshot.exists ||
            adminSnapshot.data()?.role !== "admin"
        ) {
            return response(403, {
                success: false,
                message: "আপনার অ্যাডমিন অনুমতি নেই।"
            }, siteOrigin);
        }


        // INPUT

        let input;

        try {
            input = await request.json();
        } catch {
            return response(400, {
                success: false,
                message: "অনুরোধের তথ্য সঠিক নয়।"
            }, siteOrigin);
        }

        const action = String(input.action || "");
        const uid = String(input.uid || "").trim();


        // =====================================
        // LIST REQUESTS
        // =====================================

        if (action === "list") {

            const snapshot = await db
                .collection("account_deletion_requests")
                .orderBy("requestedAt", "desc")
                .limit(200)
                .get();

            const requests = snapshot.docs.map(item => {

                const data = item.data();

                return {
                    uid: item.id,
                    displayName: data.displayName || "",
                    email: data.email || "",
                    provider: data.provider || "",
                    status: data.status || "pending",
                    requestedAt:
                        data.requestedAt?.toDate?.()?.toISOString() || null
                };

            });

            return response(200, {
                success: true,
                requests
            }, siteOrigin);

        }


        // =====================================
        // VALIDATE UID
        // =====================================

        if (
            !uid ||
            uid.length > 128 ||
            !/^[a-zA-Z0-9_-]+$/.test(uid)
        ) {
            return response(400, {
                success: false,
                message: "ব্যবহারকারীর UID সঠিক নয়।"
            }, siteOrigin);
        }

        if (uid === decoded.uid) {
            return response(400, {
                success: false,
                message: "নিজের অ্যাডমিন অ্যাকাউন্ট এই পদ্ধতিতে মুছতে পারবেন না।"
            }, siteOrigin);
        }

        const requestRef = db
            .collection("account_deletion_requests")
            .doc(uid);

        const adminTarget = await db
            .collection("admins")
            .doc(uid)
            .get();

        if (adminTarget.exists) {
            return response(403, {
                success: false,
                message: "অ্যাডমিন অ্যাকাউন্ট এই পদ্ধতিতে মুছে ফেলা যাবে না।"
            }, siteOrigin);
        }


        // =====================================
        // REJECT REQUEST
        // =====================================

        if (action === "reject") {

            const result = await db.runTransaction(async transaction => {

                const snapshot = await transaction.get(requestRef);

                if (!snapshot.exists) return "not-found";

                const data = snapshot.data();

                if (data.status !== "pending") {
                    return "already-processed";
                }

                transaction.update(requestRef, {
                    status: "rejected",
                    reviewedAt: FieldValue.serverTimestamp(),
                    reviewedBy: decoded.uid,
                    reviewNote: "অ্যাডমিন অনুরোধটি বাতিল করেছেন।"
                });

                return "success";

            });

            if (result === "not-found") {
                return response(404, {
                    success: false,
                    message: "অনুরোধটি পাওয়া যায়নি।"
                }, siteOrigin);
            }

            if (result !== "success") {
                return response(409, {
                    success: false,
                    message: "অনুরোধটি ইতিমধ্যে প্রক্রিয়াধীন বা নিষ্পত্তি হয়েছে।"
                }, siteOrigin);
            }

            return response(200, {
                success: true,
                message: "অনুরোধ বাতিল হয়েছে। ব্যবহারকারীর অ্যাকাউন্ট অক্ষত আছে।"
            }, siteOrigin);

        }


        // =====================================
        // APPROVE REQUEST
        // =====================================

        if (action !== "approve") {
            return response(400, {
                success: false,
                message: "অনুমোদিত action নয়।"
            }, siteOrigin);
        }


        // ATOMIC PROCESSING LOCK

        const lockResult = await db.runTransaction(async transaction => {

            const snapshot = await transaction.get(requestRef);

            if (!snapshot.exists) return "not-found";

            const data = snapshot.data();

            if (data.uid !== uid) return "uid-mismatch";

            if (data.status === "approved") {
                return "already-approved";
            }

            if (data.status === "rejected") {
                return "already-rejected";
            }

            if (data.status === "processing") {

                const processingTime =
                    data.processingAt?.toDate?.()?.getTime?.() || 0;

                if (
                    processingTime &&
                    Date.now() - processingTime < PROCESSING_TIMEOUT
                ) {
                    return "processing";
                }

            } else if (data.status !== "pending") {
                return "invalid-status";
            }

            transaction.update(requestRef, {
                status: "processing",
                processingAt: FieldValue.serverTimestamp(),
                processedBy: decoded.uid,
                processingError: FieldValue.delete()
            });

            return "locked";

        });


        if (lockResult !== "locked") {

            const messages = {
                "not-found": "অনুরোধটি পাওয়া যায়নি।",
                "uid-mismatch": "অনুরোধের UID মেলেনি।",
                "already-approved": "এই অনুরোধ ইতিমধ্যে অনুমোদিত হয়েছে।",
                "already-rejected": "এই অনুরোধ বাতিল করা হয়েছে।",
                "processing": "অনুরোধটি বর্তমানে প্রক্রিয়াধীন। কিছুক্ষণ পর আবার চেষ্টা করুন।",
                "invalid-status": "অনুরোধের অবস্থা সঠিক নয়।"
            };

            return response(409, {
                success: false,
                message: messages[lockResult] || "অনুরোধটি গ্রহণ করা যায়নি।"
            }, siteOrigin);

        }


        // =====================================
        // DELETE AUTH ACCOUNT
        // =====================================

        try {

            try {

                await auth.deleteUser(uid);

            } catch (error) {

                // A retry is safe if Auth deletion already succeeded.
                if (error.code !== "auth/user-not-found") {
                    throw error;
                }

            }


            // DELETE PROFILE

            await db
                .collection("user_profiles")
                .doc(uid)
                .delete();


            // FINALIZE REQUEST WITHOUT PERSONAL DATA

            await requestRef.update({

                status: "approved",

                reviewedAt: FieldValue.serverTimestamp(),
                reviewedBy: decoded.uid,

                displayName: FieldValue.delete(),
                email: FieldValue.delete(),
                photoURL: FieldValue.delete(),
                provider: FieldValue.delete(),

                processingError: FieldValue.delete(),

                reviewNote: "অ্যাকাউন্ট মুছে ফেলা হয়েছে।"

            });


            return response(200, {
                success: true,
                message: "অ্যাকাউন্ট সফলভাবে মুছে ফেলা হয়েছে।"
            }, siteOrigin);

        } catch (deletionError) {

            console.error(
                "Account deletion processing error:",
                deletionError
            );

            // Keep status as processing.
            // A retry can safely continue after the timeout.

            try {

                await requestRef.update({
                    processingError:
                        "প্রক্রিয়া সম্পন্ন হয়নি। পরে আবার চেষ্টা করুন।",
                    processingFailedAt: FieldValue.serverTimestamp()
                });

            } catch (updateError) {

                console.error(
                    "Could not update deletion request:",
                    updateError
                );

            }

            return response(500, {
                success: false,
                message: "অ্যাকাউন্ট মুছে ফেলার প্রক্রিয়া সম্পন্ন হয়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।"
            }, siteOrigin);

        }

    } catch (error) {

        console.error(
            "Smart Pekua account-deletion error:",
            error
        );

        return response(500, {
            success: false,
            message: "সার্ভার থেকে অনুরোধটি সম্পন্ন করা যায়নি।"
        }, siteOrigin);

    }

}
