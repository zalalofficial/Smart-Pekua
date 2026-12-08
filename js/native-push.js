
/* Smart Pekua Native Android FCM Bridge
 * Connects Android Firebase Push Notifications
 * with the existing Netlify token registration function.
 */

import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';

import { initializeApp } from 'firebase/app';

import {
  getAuth,
  signInAnonymously,
  getIdToken
} from 'firebase/auth';

const SITE_URL = 'https://smartpekua.netlify.app';

const REGISTER_URL =
  `${SITE_URL}/.netlify/functions/register-push-token`;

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
  let nativeAuth = null;
  let startPromise = null;
  let listenersReady = false;

  const state = {
    started: false,
    registered: false,
    success: false,
    message: 'Android নোটিফিকেশন চালু করতে প্রস্তুত।'
  };

  function updateStatus(message, success = false) {
    state.message = message;
    state.success = success;

    window.dispatchEvent(
      new CustomEvent('smartpekua-native-push-status', {
        detail: { ...state }
      })
    );
  }

  async function getAnonymousUser() {
    await nativeAuth.authStateReady();

    if (nativeAuth.currentUser) {
      return nativeAuth.currentUser;
    }

    const credential = await signInAnonymously(nativeAuth);

    return credential.user;
  }

  async function registerTokenOnServer(token) {
    if (!token?.value) {
      throw new Error('FCM registration token পাওয়া যায়নি।');
    }

    updateStatus('FCM Token পাওয়া গেছে। সার্ভারে নিবন্ধন হচ্ছে...');
    updateStatus('Firebase Anonymous Login হচ্ছে...');

    const user = await getAnonymousUser();
    const idToken = await getIdToken(user, true);

    updateStatus('Firebase Login সফল। Netlify সার্ভারে Token পাঠানো হচ্ছে...');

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

    state.registered = true;

    updateStatus(
      '✅ Android নোটিফিকেশন সফলভাবে চালু হয়েছে।',
      true
    );

    console.log('Smart Pekua Android FCM registration successful.');
  }

  async function setupListeners() {
    if (listenersReady) return;

    await PushNotifications.addListener(
      'registration',
      async (token) => {
        try {
          await registerTokenOnServer(token);
        } catch (error) {
          console.error('Smart Pekua token registration error:', error);
          updateStatus('Token নিবন্ধন সমস্যা: ' + error.message);
        }
      }
    );

    await PushNotifications.addListener(
      'registrationError',
      (error) => {
        console.error('Smart Pekua FCM registration failed:', error);

        updateStatus(
          'FCM Registration সমস্যা: ' +
          (error?.message || 'অজানা সমস্যা')
        );
      }
    );

    await PushNotifications.addListener(
      'pushNotificationReceived',
      (notification) => {
        console.log(
          'Smart Pekua notification received:',
          notification
        );
      }
    );


    // Open the exact notification details when tapped.
    await PushNotifications.addListener(
      'pushNotificationActionPerformed',
      (action) => {
        const data = action.notification?.data || {};

        let notificationId =
          typeof data.notificationId === 'string'
            ? data.notificationId
            : '';

        // If notificationId is missing, try extracting it from data.url.
        if (!notificationId && typeof data.url === 'string') {
          try {
            const parsedUrl = new URL(data.url, SITE_URL);
            notificationId = parsedUrl.searchParams.get('id') || '';
          } catch (error) {
            console.error('Notification URL parse error:', error);
          }
        }

        let target;

        if (
          notificationId &&
          /^[a-zA-Z0-9_-]{10,150}$/.test(notificationId)
        ) {
          target =
            `${SITE_URL}/notifications.html?id=${encodeURIComponent(notificationId)}`;
        } else {
          target = `${SITE_URL}/notifications.html`;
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
  }

  async function startNativePush() {
    if (state.success) return true;

    if (startPromise) return startPromise;

    startPromise = (async () => {
      try {
        updateStatus('Android নোটিফিকেশন প্রস্তুত করা হচ্ছে...');

        const nativeApp = initializeApp(
          firebaseConfig,
          'smart-pekua-native-auth'
        );

        nativeAuth = getAuth(nativeApp);

        await getAnonymousUser();

        await PushNotifications.createChannel({
          id: CHANNEL_ID,
          name: 'Smart Pekua Updates',
          description: 'Smart Pekua notices and app updates',
          importance: 5,
          visibility: 1,
          sound: 'default',
          vibration: true
        });

        await setupListeners();

        let permission =
          await PushNotifications.checkPermissions();

        if (permission.receive !== 'granted') {
          updateStatus('নোটিফিকেশন অনুমতি চাওয়া হচ্ছে...');

          permission =
            await PushNotifications.requestPermissions();
        }

        if (permission.receive !== 'granted') {
          throw new Error('নোটিফিকেশন অনুমতি দেওয়া হয়নি।');
        }

        state.started = true;

        updateStatus('অনুমতি পাওয়া গেছে। FCM Token তৈরি হচ্ছে...');

        await PushNotifications.register();

        return true;

      } catch (error) {
        console.error('Smart Pekua Native Push Error:', error);

        updateStatus('সমস্যা: ' + error.message);

        return false;

      } finally {
        startPromise = null;
      }
    })();

    return startPromise;
  }

  window.SmartPekuaNativePush = {
    isNativeAndroid: true,
    start: startNativePush,
    getStatus: () => ({ ...state })
  };

  window.dispatchEvent(
    new Event('smartpekua-native-push-ready')
  );

  console.log('Smart Pekua Native FCM Bridge is ready.');
}
