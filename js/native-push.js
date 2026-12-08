
/* Smart Pekua native Android FCM bridge.
 * Android uses Firebase Anonymous Auth for token registration.
 * Existing Web/PWA App Check remains unchanged.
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
const REGISTER_URL = `${SITE_URL}/.netlify/functions/register-push-token`;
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
  let registrationInProgress = false;
  let nativeAuth;

  const getAnonymousUser = async () => {
    // Wait until Firebase restores any previously saved session.
    await nativeAuth.authStateReady();

    if (nativeAuth.currentUser) {
      return nativeAuth.currentUser;
    }

    const credential = await signInAnonymously(nativeAuth);
    return credential.user;
  };

  const registerTokenOnServer = async (token) => {
    if (!token?.value) {
      throw new Error('FCM registration token পাওয়া যায়নি।');
    }

    const anonymousUser = await getAnonymousUser();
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
  };

  const startNativePush = async () => {
    if (registrationInProgress) return;

    registrationInProgress = true;

    try {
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

      await PushNotifications.addListener(
        'registration',
        async (token) => {
          try {
            await registerTokenOnServer(token);
          } catch (error) {
            console.error(
              'Smart Pekua token save failed:',
              error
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

      await PushNotifications.addListener(
        'pushNotificationActionPerformed',
        (action) => {
          const target =
            action.notification?.data?.url || '/notices.html';

          if (
            typeof target === 'string' &&
            target.startsWith('/') &&
            !target.startsWith('//') &&
            !target.includes('\\')
          ) {
            window.location.href = target;
          }
        }
      );

      let permission =
        await PushNotifications.checkPermissions();

      if (permission.receive !== 'granted') {
        permission =
          await PushNotifications.requestPermissions();
      }

      if (permission.receive === 'granted') {
        await PushNotifications.register();
      } else {
        console.warn(
          'Smart Pekua notification permission was not granted.'
        );
      }
    } catch (error) {
      console.error(
        'Could not initialize Smart Pekua native notifications:',
        error
      );
    } finally {
      registrationInProgress = false;
    }
  };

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
