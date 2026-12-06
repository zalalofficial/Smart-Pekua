/* Smart Pekua native Android FCM bridge.
 * Web/PWA push code is not modified. This bridge runs only inside Capacitor Android.
 */
import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';
import { FirebaseAppCheck } from '@capacitor-firebase/app-check';

const SITE_URL = 'https://smartpekua.netlify.app';
const REGISTER_URL = `${SITE_URL}/.netlify/functions/register-push-token`;
const CHANNEL_ID = 'smart-pekua-updates';

if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android') {
  let registrationInProgress = false;

  const registerTokenOnServer = async (token) => {
    if (!token?.value) throw new Error('FCM registration token পাওয়া যায়নি।');

    const appCheckResult = await FirebaseAppCheck.getToken({ forceRefresh: false });
    if (!appCheckResult?.token) throw new Error('Android App Check token পাওয়া যায়নি।');

    const response = await fetch(REGISTER_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Firebase-AppCheck': appCheckResult.token
      },
      body: JSON.stringify({
        token: token.value,
        platform: 'android-apk',
        userAgent: navigator.userAgent
      })
    });

    let result;
    try { result = await response.json(); }
    catch { throw new Error(`Token নিবন্ধন সার্ভারের উত্তর পাওয়া যায়নি (HTTP ${response.status})।`); }
    if (!response.ok || !result.success) {
      throw new Error(result.message || `Android token নিবন্ধন ব্যর্থ (HTTP ${response.status})।`);
    }
    console.log('Smart Pekua Android FCM token registered.');
  };

  const startNativePush = async () => {
    if (registrationInProgress) return;
    registrationInProgress = true;
    try {
      // Native Android provider uses Firebase App Check Play Integrity.
      await FirebaseAppCheck.initialize({ isTokenAutoRefreshEnabled: true });

      await PushNotifications.createChannel({
        id: CHANNEL_ID,
        name: 'Smart Pekua Updates',
        description: 'Smart Pekua notices and app updates',
        importance: 5,
        visibility: 1,
        sound: 'default',
        vibration: true
      });

      await PushNotifications.addListener('registration', async (token) => {
        try { await registerTokenOnServer(token); }
        catch (error) { console.error('Smart Pekua token save failed:', error); }
      });

      await PushNotifications.addListener('registrationError', (error) => {
        console.error('Smart Pekua native FCM registration failed:', error);
      });

      await PushNotifications.addListener('pushNotificationReceived', (notification) => {
        // The admin message is also stored in Firestore and appears in the app inbox.
        console.log('Smart Pekua notification received in foreground:', notification);
      });

      await PushNotifications.addListener('pushNotificationActionPerformed', (action) => {
        const target = action.notification?.data?.url || '/notices.html';
        if (typeof target === 'string' && target.startsWith('/') && !target.startsWith('//') && !target.includes('\\')) {
          window.location.href = target;
        }
      });

      let permission = await PushNotifications.checkPermissions();
      if (permission.receive !== 'granted') permission = await PushNotifications.requestPermissions();
      if (permission.receive === 'granted') {
        await PushNotifications.register();
      } else {
        console.warn('Smart Pekua notification permission was not granted.');
      }
    } catch (error) {
      console.error('Could not initialize Smart Pekua native notifications:', error);
    } finally {
      registrationInProgress = false;
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startNativePush, { once: true });
  } else {
    startNativePush();
  }
}
