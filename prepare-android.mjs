import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const androidDir = path.join(root, 'android');
const appGradle = path.join(androidDir, 'app/build.gradle');
const rootGradle = path.join(androidDir, 'build.gradle');
const manifestFile = path.join(androidDir, 'app/src/main/AndroidManifest.xml');
const htmlFile = path.join(root, 'www/index.html');
const googleJson = path.join(root, 'google-services.json');

for (const file of [appGradle, rootGradle, manifestFile, htmlFile, googleJson]) {
  if (!fs.existsSync(file)) throw new Error(`Required Android build file missing: ${file}`);
}

const config = JSON.parse(fs.readFileSync(googleJson, 'utf8'));
const androidClient = config.client?.find(c => c.client_info?.android_client_info?.package_name === 'com.smartpekua.app');
if (!androidClient) throw new Error('google-services.json does not contain Android package com.smartpekua.app.');
fs.copyFileSync(googleJson, path.join(androidDir, 'app/google-services.json'));

let rootText = fs.readFileSync(rootGradle, 'utf8');
if (!rootText.includes('com.google.gms:google-services')) {
  if (!/dependencies\s*\{/.test(rootText)) throw new Error('Cannot find root Gradle buildscript dependencies block for Google Services plugin.');
  rootText = rootText.replace(/dependencies\s*\{/, match => `${match}\n        classpath 'com.google.gms:google-services:4.4.2'`);
  fs.writeFileSync(rootGradle, rootText);
}

let appText = fs.readFileSync(appGradle, 'utf8');
if (!appText.includes("com.google.gms.google-services")) {
  appText += "\napply plugin: 'com.google.gms.google-services'\n";
  fs.writeFileSync(appGradle, appText);
}

let manifest = fs.readFileSync(manifestFile, 'utf8');
if (!manifest.includes('android.permission.POST_NOTIFICATIONS')) {
  manifest = manifest.replace(/<manifest\b[^>]*>/, match => `${match}\n    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />`);
}
const channelMeta = '<meta-data android:name="com.google.firebase.messaging.default_notification_channel_id" android:value="smart-pekua-updates" />';
if (!manifest.includes('com.google.firebase.messaging.default_notification_channel_id')) {
  manifest = manifest.replace(/<application\b[^>]*>/, match => `${match}\n        ${channelMeta}`);
}
fs.writeFileSync(manifestFile, manifest);

let html = fs.readFileSync(htmlFile, 'utf8');
if (!html.includes('native-push.bundle.js')) {
  if (!/<\/body>/i.test(html)) throw new Error('Cannot find closing body tag in www/index.html.');
  html = html.replace(/<\/body>/i, '    <script type="module" src="js/native-push.bundle.js"></script>\n</body>');
  fs.writeFileSync(htmlFile, html);
}
console.log(`Android Firebase configuration prepared for ${androidClient.client_info.mobilesdk_app_id}`);
