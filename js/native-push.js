
/* Smart Pekua native Android FCM bridge.
 * Android uses Firebase Anonymous Auth for token registration.
 * Existing Web/PWA Firebase App Check remains unchanged.
 */

import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';
import { LocalNotifications } from '@capacitor/local-notifications';
import { App } from '@capacitor/app';

import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  getIdToken
} from 'firebase/auth';

const SITE_URL = 'https://smartpekua.netlify.app';
const REGISTER_URL = 'https://smart-pekua-notifications.zalal-khan-rony.workers.dev/register-token';
const ACTIVITY_URL = 'https://smart-pekua-notifications.zalal-khan-rony.workers.dev/app-activity';
const CHANNEL_ID = 'smart-pekua-updates';

const firebaseConfig = {
  apiKey: 'AIzaSyCmt2XwFwU0ZQf55XFViIUCZVCjdY1yxcQ',
  authDomain: 'smart-pekua-abb44.firebaseapp.com',
  projectId: 'smart-pekua-abb44',
  storageBucket: 'smart-pekua-abb44.firebasestorage.app',
  messagingSenderId: '605347445387',
  appId: '1:605347445387:web:016b6e99b6de8daa8e728e'
};

if (
  Capacitor.isNativePlatform() &&
  Capacitor.getPlatform() === 'android'
) {

  let nativeAuth;
  let anonymousUser;
  let initializationPromise = null;
  let listenersReady = false;
  let registerRequested = false;

  const state = {
    message: 'Android Native FCM প্রস্তুত হচ্ছে...',
    success: false
  };

  function publishStatus(message, success = false) {

    state.message = message;
    state.success = success;

    window.dispatchEvent(
      new CustomEvent('smartpekua-native-push-status', {
        detail: {
          message,
          success
        }
      })
    );
  }

  const recordAppActivity = async () => {
    try {
      let installationId = localStorage.getItem('smartpekua_installation_id');
      if (!installationId) {
        installationId = crypto.randomUUID();
        localStorage.setItem('smartpekua_installation_id', installationId);
      }
      let appInfo = { version: 'unknown', build: '' };
      try { appInfo = await App.getInfo(); } catch {}
      const osMatch = navigator.userAgent.match(/Android\s([0-9.]+)/i);
      const idToken = await getIdToken(anonymousUser, true);
      const response = await fetch(ACTIVITY_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${idToken}` },
        signal: AbortSignal.timeout(5000),
        body: JSON.stringify({
          installationId,
          appVersion: appInfo.version || 'unknown',
          build: appInfo.build || '',
          osVersion: osMatch ? osMatch[1] : 'unknown',
          userAgent: navigator.userAgent
        })
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
    } catch (error) {
      console.warn('Smart Pekua app activity could not be recorded:', error);
    }
  };

  const registerTokenOnServer = async (token) => {

    if (!token?.value) {
      throw new Error('FCM registration token পাওয়া যায়নি।');
    }

    if (!anonymousUser) {
      const credential = await signInAnonymously(nativeAuth);
      anonymousUser = credential.user;
    }

    const idToken = await getIdToken(anonymousUser, true);

    const response = await fetch(REGISTER_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${idToken}`
      },
      body: JSON.stringify({
        token: token.value,
        platform: 'android-apk',
        userAgent: navigator.userAgent
      })
    });

    let result;

    try {
      result = await response.json();
    } catch {
      throw new Error(
        `সার্ভারের উত্তর পাওয়া যায়নি (HTTP ${response.status})।`
      );
    }

    if (!response.ok || !result.success) {
      throw new Error(
        result.message ||
        `Token নিবন্ধন ব্যর্থ (HTTP ${response.status})।`
      );
    }

    console.log('Smart Pekua Android FCM token registered.');

    publishStatus(
      '✅ Android নোটিফিকেশন চালু হয়েছে।',
      true
    );
  };

  const setupListeners = async () => {

    if (listenersReady) return;

    await PushNotifications.addListener(
      'registration',
      async (token) => {

        publishStatus(
          'FCM Token পাওয়া গেছে। সার্ভারে নিবন্ধন হচ্ছে...'
        );

        try {
          await registerTokenOnServer(token);
        } catch (error) {

          console.error(
            'Smart Pekua token save failed:',
            error
          );

          publishStatus(
            'Token নিবন্ধন সমস্যা: ' + error.message
          );
        }
      }
    );

    await PushNotifications.addListener(
      'registrationError',
      (error) => {

        console.error(
          'Smart Pekua FCM registration failed:',
          error
        );

        publishStatus(
          'FCM Registration সমস্যা হয়েছে।'
        );
      }
    );

    await PushNotifications.addListener(
      'pushNotificationReceived',
      async (notification) => {

        console.log(
          'Smart Pekua notification received:',
          notification
        );

        // Android does not automatically show FCM notification payloads
        // in the system tray while the app is foregrounded.
        // Convert the received foreground push into a visible local notification.
        try {
          let permission = await LocalNotifications.checkPermissions();

          if (permission.display !== 'granted') {
            permission = await LocalNotifications.requestPermissions();
          }

          if (permission.display !== 'granted') {
            console.warn('Local notification permission is not granted.');
            return;
          }

          const data = notification.data || {};
          const title = notification.title || data.title || 'Smart Pekua';
          const body = notification.body || data.body || 'নতুন বিজ্ঞপ্তি এসেছে।';

          await LocalNotifications.schedule({
            notifications: [{
              id: Date.now() % 2147483647,
              title,
              body,
              schedule: {
                at: new Date(Date.now() + 700)
              },
              channelId: CHANNEL_ID,
              extra: data
            }]
          });

        } catch (error) {
          console.error(
            'Foreground notification display failed:',
            error
          );
        }
      }
    );

    // Android notification tap handler
    await PushNotifications.addListener(
      'pushNotificationActionPerformed',
      (action) => {

        const data = action.notification?.data || {};

        let notificationId =
          typeof data.notificationId === 'string'
            ? data.notificationId
            : '';

        // ID না থাকলে URL থেকে notificationId বের করবে
        if (!notificationId && typeof data.url === 'string') {

          try {
            const parsedUrl = new URL(data.url, SITE_URL);

            if (parsedUrl.origin === SITE_URL) {
              notificationId =
                parsedUrl.searchParams.get('notificationId') || '';
            }

          } catch (error) {
            console.warn(
              'Notification URL parse failed:',
              error
            );
          }
        }

        // সবসময় Smart Pekua হোমপেজ খুলবে
        let target = `${SITE_URL}/`;

        // নির্দিষ্ট নোটিফিকেশনের ID হোমপেজে পাঠাবে
        if (
          notificationId &&
          /^[a-zA-Z0-9_-]{10,150}$/.test(notificationId)
        ) {

          target =
            `${SITE_URL}/?notificationId=${encodeURIComponent(notificationId)}`;
        }

        console.log(
          'Smart Pekua notification clicked:',
          data,
          target
        );

        window.location.href = target;
      }
    );

    listenersReady = true;
  };

  const startNativePush = async () => {

    if (registerRequested) return true;

    if (initializationPromise) {
      return initializationPromise;
    }

    initializationPromise = (async () => {

      const nativeApp = initializeApp(
        firebaseConfig,
        'smart-pekua-native-auth'
      );

      nativeAuth = getAuth(nativeApp);

      const credential = await signInAnonymously(nativeAuth);
      anonymousUser = credential.user;

      // Best-effort heartbeat; failures must never block notification setup.
      await recordAppActivity();
      await setupListeners();

      await PushNotifications.createChannel({
        id: CHANNEL_ID,
        name: 'Smart Pekua Updates',
        description: 'Smart Pekua notices and app updates',
        importance: 5,
        visibility: 1,
        sound: 'default',
        vibration: true
      });

      let permission =
        await PushNotifications.checkPermissions();

      if (permission.receive !== 'granted') {
        permission =
          await PushNotifications.requestPermissions();
      }

      if (permission.receive !== 'granted') {

        publishStatus(
          'নোটিফিকেশন অনুমতি দেওয়া হয়নি। Android Settings থেকে অনুমতি দিন।'
        );

        return false;
      }

      publishStatus(
        'নোটিফিকেশন অনুমতি পাওয়া গেছে। FCM Token নিবন্ধন হচ্ছে...'
      );

      registerRequested = true;

      await PushNotifications.register();

      return true;

    })().catch((error) => {

      registerRequested = false;

      console.error(
        'Could not initialize Smart Pekua native notifications:',
        error
      );

      publishStatus(
        'নোটিফিকেশন চালু করা যায়নি: ' +
        (error?.message || 'অজানা সমস্যা')
      );

      return false;

    }).finally(() => {

      initializationPromise = null;

    });

    return initializationPromise;
  };

  // Make native FCM accessible to push-notification.js.
  window.SmartPekuaNativePush = {
    isNativeAndroid: true,
    start: startNativePush,
    getStatus: () => ({ ...state })
  };

  window.dispatchEvent(
    new Event('smartpekua-native-push-ready')
  );

  // Preserve automatic native registration on app launch.
  if (document.readyState === 'loading') {

    document.addEventListener(
      'DOMContentLoaded',
      startNativePush,
      { once: true }
    );

  } else {

    startNativePush();

  }
}
