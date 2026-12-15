import { createHash } from 'node:crypto';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAppCheck } from 'firebase-admin/app-check';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

const PROJECT_ID = 'smart-pekua-abb44';
const WEB_APP_ID = '1:605347445387:web:016b6e99b6de8daa8e728e';
const DEFAULT_SITE_URL = 'https://smartpekua.netlify.app';
const TOKEN_COLLECTION = 'push_notification_tokens';
const ANDROID_ORIGINS = new Set([
  'https://localhost',
  'http://localhost',
  'capacitor://localhost'
]);

function getAdminApp() {
  const existing = getApps().find((app) => app.name === 'smart-pekua-netlify-admin');
  if (existing) return existing;
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!raw) throw new Error('Netlify environment variable FIREBASE_SERVICE_ACCOUNT_JSON সেট করা হয়নি।');
  let serviceAccount;
  try { serviceAccount = JSON.parse(raw); }
  catch { throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON সঠিক JSON নয়।'); }
  if (serviceAccount.project_id !== PROJECT_ID) throw new Error('Service account JSON ভুল Firebase project-এর।');
  return initializeApp({ credential: cert(serviceAccount), projectId: PROJECT_ID }, 'smart-pekua-netlify-admin');
}

function jsonResponse(status, payload, origin) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': origin,
      'Vary': 'Origin',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Firebase-AppCheck, Authorization'
    }
  });
}

export default async function handler(request) {
  const requestOrigin = request.headers.get('origin') || '';
  const siteOrigin = new URL((process.env.PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(/\/$/, '')).origin;
  const allowedOrigins = new Set([siteOrigin, ...ANDROID_ORIGINS]);
  if (!allowedOrigins.has(requestOrigin)) {
    return jsonResponse(403, { success: false, message: 'এই উৎস থেকে অনুরোধ অনুমোদিত নয়।' }, siteOrigin);
  }
  if (request.method === 'OPTIONS') return jsonResponse(200, { success: true }, requestOrigin);
  if (request.method !== 'POST') return jsonResponse(405, { success: false, message: 'শুধু POST request গ্রহণযোগ্য।' }, requestOrigin);

  try {
    const app = getAdminApp();
    const isAndroid = ANDROID_ORIGINS.has(requestOrigin);
    let verifiedAppId = WEB_APP_ID;

    if (isAndroid) {
      // Android APK: verify a Firebase Anonymous Auth ID token.
      // This is authentication, not device/app attestation like App Check.
      const authorization = request.headers.get('authorization') || '';
      const match = authorization.match(/^Bearer\s+(.+)$/i);
      if (!match) return jsonResponse(401, { success: false, message: 'Android Firebase login token পাওয়া যায়নি।' }, requestOrigin);
      const decoded = await getAuth(app).verifyIdToken(match[1], true);
      if (decoded.firebase?.sign_in_provider !== 'anonymous') {
        return jsonResponse(403, { success: false, message: 'Android-এর Anonymous login গ্রহণযোগ্য নয়।' }, requestOrigin);
      }
      verifiedAppId = 'android-anonymous-auth';
    } else {
      // Web/PWA: preserve the existing App Check verification unchanged.
      const appCheckToken = request.headers.get('x-firebase-appcheck') || '';
      if (!appCheckToken) return jsonResponse(401, { success: false, message: 'App Check token পাওয়া যায়নি।' }, requestOrigin);
      const claims = await getAppCheck(app).verifyToken(appCheckToken);
      if (claims.appId !== WEB_APP_ID) {
        return jsonResponse(403, { success: false, message: 'এই Smart Pekua Web App থেকে অনুরোধটি আসেনি।' }, requestOrigin);
      }
      verifiedAppId = claims.appId;
    }

    let input;
    try { input = await request.json(); }
    catch { return jsonResponse(400, { success: false, message: 'অনুরোধের তথ্য সঠিক JSON নয়।' }, requestOrigin); }

    const token = typeof input.token === 'string' ? input.token.trim() : '';
    if (token.length < 50 || token.length > 4096) {
      return jsonResponse(400, { success: false, message: 'FCM registration token সঠিক নয়।' }, requestOrigin);
    }

    const platform = isAndroid ? 'android-apk' : (input.platform === 'web-pwa' ? 'web-pwa' : 'web');
    const userAgent = String(input.userAgent || '').slice(0, 350);
    const key = createHash('sha256').update(token).digest('hex');
    const db = getFirestore(app);
    await db.collection(TOKEN_COLLECTION).doc(key).set({
      token, platform, userAgent,
      updatedAt: new Date().toISOString(),
      appId: verifiedAppId,
      active: true
    }, { merge: true });

    return jsonResponse(200, {
      success: true,
      message: 'এই ডিভাইসে Push Notification নিবন্ধিত হয়েছে।',
      platform
    }, requestOrigin);
  } catch (error) {
    console.error('Smart Pekua register-push-token error:', error);
    return jsonResponse(500, {
      success: false,
      message: 'ডিভাইস নিবন্ধন করা যায়নি। Netlify Functions ও Firebase Authentication/Environment Variable পরীক্ষা করুন।'
    }, requestOrigin);
  }
}
