# Smart Pekua Notification Worker (Cloudflare)

This Worker replaces the two Netlify Functions used by Android push registration and admin push sending. It does not change the Firebase project or Firestore collections.

## Deploy
1. Create a Cloudflare account and open Workers & Pages.
2. Create a Worker named `smart-pekua-notifications`.
3. Open Edit Code and replace the starter code with the complete contents of `cloudflare/worker.js`.
4. In Worker Settings → Variables and Secrets, add a **Secret** named `FIREBASE_SERVICE_ACCOUNT_JSON`.
5. The secret value is the complete Firebase service-account JSON for project `smart-pekua-abb44`. Never commit it to GitHub or place it in the APK.
6. Deploy. Copy the Worker URL, for example `https://smart-pekua-notifications.<your-subdomain>.workers.dev`.

## Required service-account permissions
The service account needs:
- Firebase Authentication user verification is performed locally against Google's public signing keys.
- Cloud Datastore / Firestore read and write access to `admins`, `notifications`, and `push_notification_tokens`.
- Firebase Cloud Messaging API send permission.

Enable **Firebase Cloud Messaging API (V1)** in the Google Cloud project if it is not enabled. Do not share the service-account JSON with anyone.

## Endpoints
- `POST /register-token`: Android Anonymous Firebase ID token + FCM token.
- `POST /send-notification`: Admin Firebase ID token + notification payload.
- `OPTIONS` is supported for Capacitor Android and the existing website origin.

## Smoke tests
- Open the base Worker URL in a browser: a JSON 404 is expected (not HTML).
- The APK registration and Admin send endpoints must be tested from the actual Android APK after its endpoint is configured.
- A 401 response without a Bearer token is expected for protected POST endpoints.

## Important
The Worker is only source code until it is deployed in your Cloudflare account. No secret or account-specific Worker URL is included in this repository. Keep the existing Netlify Functions until the new Worker is deployed and the new APK has passed device testing.
