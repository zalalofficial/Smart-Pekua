
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();

const androidDir = path.join(root, 'android');
const appDir = path.join(androidDir, 'app');
const resDir = path.join(appDir, 'src/main/res');

const appGradle = path.join(appDir, 'build.gradle');
const rootGradle = path.join(androidDir, 'build.gradle');
const manifestFile = path.join(appDir, 'src/main/AndroidManifest.xml');
const htmlFile = path.join(root, 'www/index.html');
const splashFile = path.join(root, 'www/splash.html');
const splashJsFile = path.join(root, 'www/js/splash.js');
const googleJson = path.join(root, 'google-services.json');
const versionFile = path.join(root, 'www/version.json');
const variablesGradle = path.join(androidDir, 'variables.gradle');

// =========================================
// REQUIRED FILE CHECK
// =========================================

for (const file of [
  appGradle,
  rootGradle,
  manifestFile,
  htmlFile,
  splashFile,
  splashJsFile,
  googleJson,
  versionFile,
  path.join(root, 'www/js/app-version-public.js'),
  path.join(root, 'www/more.html'),
]) {
  if (!fs.existsSync(file)) {
    throw new Error(`Required build file missing: ${file}`);
  }
}

// =========================================
// FIREBASE AUTHENTICATION NATIVE PROVIDERS
// =========================================

if (!fs.existsSync(variablesGradle)) {
  throw new Error('Android variables.gradle file not found.');
}

let variablesText = fs.readFileSync(variablesGradle, 'utf8');

if (!/rgcfaIncludeGoogle\s*=/.test(variablesText)) {
  variablesText = variablesText.replace(
    /ext\s*\{/,
    match => `${match}\n    rgcfaIncludeGoogle = true`
  );
} else {
  variablesText = variablesText.replace(
    /rgcfaIncludeGoogle\s*=\s*(true|false)/,
    'rgcfaIncludeGoogle = true'
  );
}

if (!/rgcfaIncludeFacebook\s*=/.test(variablesText)) {
  variablesText = variablesText.replace(
    /ext\s*\{/,
    match => `${match}\n    rgcfaIncludeFacebook = true`
  );
} else {
  variablesText = variablesText.replace(
    /rgcfaIncludeFacebook\s*=\s*(true|false)/,
    'rgcfaIncludeFacebook = true'
  );
}

if (!/androidxCredentialsVersion\s*=/.test(variablesText)) {
  variablesText = variablesText.replace(
    /ext\s*\{/,
    match => `${match}\n    androidxCredentialsVersion = '1.3.0'`
  );
} else {
  variablesText = variablesText.replace(
    /androidxCredentialsVersion\s*=\s*['"][^'"]+['"]/,
    "androidxCredentialsVersion = '1.3.0'"
  );
}

fs.writeFileSync(variablesGradle, variablesText);

console.log('Google and Facebook native authentication enabled.');
// =========================================
// APP VERSION CONFIGURATION
// =========================================

const versionData = JSON.parse(
  fs.readFileSync(versionFile, 'utf8')
);

const versionName = String(versionData.latest || '').trim();
const versionCode = Number(versionData.versionCode);

if (!versionName) {
  throw new Error('version.json latest version is missing.');
}

if (!Number.isInteger(versionCode) || versionCode < 1) {
  throw new Error('version.json versionCode must be a positive integer.');
}

if (!/^\d+\.\d+\.\d+$/.test(versionName)) {
  throw new Error(
    `Invalid versionName: ${versionName}. Expected format: 1.0.0`
  );
}

let appText = fs.readFileSync(appGradle, 'utf8');

if (!/versionCode\s+\d+/.test(appText)) {
  throw new Error('Cannot find versionCode in Android app build.gradle.');
}

if (!/versionName\s+['"][^'"]+['"]/.test(appText)) {
  throw new Error('Cannot find versionName in Android app build.gradle.');
}

appText = appText.replace(
  /versionCode\s+\d+/,
  `versionCode ${versionCode}`
);

appText = appText.replace(
  /versionName\s+['"][^'"]+['"]/,
  `versionName "${versionName}"`
);

fs.writeFileSync(appGradle, appText);

console.log('Android app version configured.');
console.log(`Version Name: ${versionName}`);
console.log(`Version Code: ${versionCode}`);

// =========================================
// FIREBASE ANDROID CONFIGURATION
// =========================================

const config = JSON.parse(fs.readFileSync(googleJson, 'utf8'));

const androidClient = config.client?.find(
  c =>
    c.client_info?.android_client_info?.package_name ===
    'com.smartpekua.app'
);

if (!androidClient) {
  throw new Error(
    'google-services.json does not contain Android package com.smartpekua.app.'
  );
}

fs.copyFileSync(
  googleJson,
  path.join(appDir, 'google-services.json')
);

// =========================================
// GOOGLE SERVICES GRADLE PLUGIN
// =========================================

let rootText = fs.readFileSync(rootGradle, 'utf8');

if (!rootText.includes('com.google.gms:google-services')) {
  if (!/dependencies\s*\{/.test(rootText)) {
    throw new Error(
      'Cannot find root Gradle buildscript dependencies block.'
    );
  }

  rootText = rootText.replace(
    /dependencies\s*\{/,
    match =>
      `${match}\n        classpath 'com.google.gms:google-services:4.4.2'`
  );

  fs.writeFileSync(rootGradle, rootText);
}

appText = fs.readFileSync(appGradle, 'utf8');

if (!appText.includes('com.google.gms.google-services')) {
  appText += "\napply plugin: 'com.google.gms.google-services'\n";
  fs.writeFileSync(appGradle, appText);
}

// =========================================
// ANDROID NOTIFICATION PERMISSION + ICON
// =========================================

let manifest = fs.readFileSync(manifestFile, 'utf8');

if (!manifest.includes('android.permission.POST_NOTIFICATIONS')) {
  manifest = manifest.replace(
    /<manifest\b[^>]*>/,
    match =>
      `${match}\n    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />`
  );
}

if (!manifest.includes('android.permission.RECORD_AUDIO')) {
  manifest = manifest.replace(/<manifest\b[^>]*>/, match =>
    `${match}\n    <uses-permission android:name="android.permission.RECORD_AUDIO" />\n    <queries>\n        <intent><action android:name="android.speech.RecognitionService" /></intent>\n        <intent><action android:name="android.intent.action.TTS_SERVICE" /></intent>\n    </queries>`);
}

const channelMeta =
  '<meta-data android:name="com.google.firebase.messaging.default_notification_channel_id" android:value="smart-pekua-updates" />';

const iconMeta =
  '<meta-data android:name="com.google.firebase.messaging.default_notification_icon" android:resource="@drawable/ic_stat_smartpekua" />';

if (!manifest.includes(
  'com.google.firebase.messaging.default_notification_channel_id'
)) {
  manifest = manifest.replace(
    /<application\b[^>]*>/,
    match => `${match}\n        ${channelMeta}`
  );
}

if (!manifest.includes(
  'com.google.firebase.messaging.default_notification_icon'
)) {
  manifest = manifest.replace(
    /<application\b[^>]*>/,
    match => `${match}\n        ${iconMeta}`
  );
}


// =========================================
// FACEBOOK NATIVE SDK CONFIGURATION
// =========================================

const facebookAppId = process.env.FACEBOOK_APP_ID;
const facebookClientToken = process.env.FACEBOOK_CLIENT_TOKEN;

if (!facebookAppId || !/^\d+$/.test(facebookAppId)) {
  throw new Error('FACEBOOK_APP_ID is missing or invalid.');
}

if (!facebookClientToken) {
  throw new Error('FACEBOOK_CLIENT_TOKEN is missing.');
}

const stringsFile = path.join(resDir, 'values/strings.xml');

if (!fs.existsSync(stringsFile)) {
  throw new Error('Android strings.xml file not found.');
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

let stringsXml = fs.readFileSync(stringsFile, 'utf8');

const facebookStrings = {
  facebook_app_id: facebookAppId,
  fb_login_protocol_scheme: `fb${facebookAppId}`,
  facebook_client_token: facebookClientToken
};

for (const [name, value] of Object.entries(facebookStrings)) {
  const escapedValue = escapeXml(value);
  const pattern = new RegExp(
    `<string\\s+name="${name}"[^>]*>[\\s\\S]*?<\\/string>`
  );

  const entry = `<string name="${name}">${escapedValue}</string>`;

  if (pattern.test(stringsXml)) {
    stringsXml = stringsXml.replace(pattern, entry);
  } else {
    stringsXml = stringsXml.replace(
      '</resources>',
      `    ${entry}\n</resources>`
    );
  }
}

fs.writeFileSync(stringsFile, stringsXml);

const facebookMetadata = `
        <meta-data
            android:name="com.facebook.sdk.ApplicationId"
            android:value="@string/facebook_app_id" />
        <meta-data
            android:name="com.facebook.sdk.ClientToken"
            android:value="@string/facebook_client_token" />`;

if (!manifest.includes('com.facebook.sdk.ApplicationId')) {
  manifest = manifest.replace(
    /<application\b[^>]*>/,
    match => match + facebookMetadata
  );
}

const facebookActivity = `
        <activity
            android:name="com.facebook.FacebookActivity"
            android:configChanges="keyboard|keyboardHidden|screenLayout|screenSize|orientation"
            android:label="@string/app_name"
            android:exported="true" />

        <activity
            android:name="com.facebook.CustomTabActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="fb${facebookAppId}" />
            </intent-filter>
        </activity>`;

if (!manifest.includes('com.facebook.FacebookActivity')) {
  manifest = manifest.replace(
    '</application>',
    `${facebookActivity}\n    </application>`
  );
}

console.log('Facebook Native SDK configuration added.');

fs.writeFileSync(manifestFile, manifest);

// =========================================
// IMAGE TOOL
// =========================================

const logoCandidates = [
  path.join(root, 'www/images/logo.png'),
  path.join(root, 'www/assets/images/logo.png'),
  path.join(root, 'www/img/logo.png'),
  path.join(root, 'www/logo.png')
];

const logoFile = logoCandidates.find(file => fs.existsSync(file));

if (!logoFile) {
  throw new Error(
    'Smart Pekua logo not found. Check the logo.png location inside public.'
  );
}

let imageTool = 'convert';

try {
  execFileSync('magick', ['-version'], { stdio: 'ignore' });
  imageTool = 'magick';
} catch {
  try {
    execFileSync('convert', ['-version'], { stdio: 'ignore' });
  } catch {
    throw new Error('ImageMagick is required to generate Android icons.');
  }
}

// =========================================
// SMART PEKUA APP ICON
// =========================================

const iconSizes = {
  'mipmap-mdpi': 48,
  'mipmap-hdpi': 72,
  'mipmap-xhdpi': 96,
  'mipmap-xxhdpi': 144,
  'mipmap-xxxhdpi': 192
};

for (const [folder, size] of Object.entries(iconSizes)) {
  const dir = path.join(resDir, folder);
  fs.mkdirSync(dir, { recursive: true });

  for (const iconName of ['ic_launcher.png', 'ic_launcher_round.png']) {
    execFileSync(imageTool, [
      logoFile, '-filter', 'Lanczos', '-resize', `${size}x${size}`,
      '-background', 'none', '-gravity', 'center', '-extent', `${size}x${size}`,
      path.join(dir, iconName)
    ]);
  }

  // Adaptive icon: 108dp ক্যানভাস, লোগো 66dp নিরাপদ অংশে
  const canvas = size * 108 / 48;
  const inner = Math.round(size * 66 / 48);
  execFileSync(imageTool, [
    logoFile, '-filter', 'Lanczos', '-resize', `${inner}x${inner}`,
    '-background', 'none', '-gravity', 'center', '-extent', `${canvas}x${canvas}`,
    path.join(dir, 'ic_launcher_foreground.png')
  ]);
}

// =========================================
// SMART PEKUA NOTIFICATION SMALL ICON
// =========================================

const notificationSizes = {
  'drawable-mdpi': 24,
  'drawable-hdpi': 36,
  'drawable-xhdpi': 48,
  'drawable-xxhdpi': 72,
  'drawable-xxxhdpi': 96
};

for (const [folder, size] of Object.entries(notificationSizes)) {
  const dir = path.join(resDir, folder);
  fs.mkdirSync(dir, { recursive: true });

  execFileSync(imageTool, [
    logoFile,
    '-thumbnail', `${size}x${size}`,
    '-background', 'none',
    '-gravity', 'center',
    '-extent', `${size}x${size}`,
    '-colorspace', 'gray',
    '-threshold', '50%',
    '-fill', 'white',
    '-colorize', '100',
    '-define', 'png:color-type=6',
    path.join(dir, 'ic_stat_smartpekua.png')
  ]);
}

// =========================================
// ADAPTIVE ICON BACKGROUND
// =========================================

const valuesDir = path.join(resDir, 'values');
fs.mkdirSync(valuesDir, { recursive: true });

const colorsFile = path.join(valuesDir, 'colors.xml');
const backgroundColorFile = path.join(
  valuesDir,
  'ic_launcher_background.xml'
);

if (fs.existsSync(backgroundColorFile)) {
  fs.unlinkSync(backgroundColorFile);
}

let colorsXml = fs.existsSync(colorsFile)
  ? fs.readFileSync(colorsFile, 'utf8')
  : '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n</resources>\n';

if (!colorsXml.includes('name="ic_launcher_background"')) {
  colorsXml = colorsXml.replace(
    '</resources>',
    '    <color name="ic_launcher_background">#FFFFFF</color>\n</resources>'
  );
}

fs.writeFileSync(colorsFile, colorsXml);

const adaptiveDir = path.join(resDir, 'mipmap-anydpi-v26');
fs.mkdirSync(adaptiveDir, { recursive: true });

const adaptiveIcon = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
`;

fs.writeFileSync(
  path.join(adaptiveDir, 'ic_launcher.xml'),
  adaptiveIcon
);

fs.writeFileSync(
  path.join(adaptiveDir, 'ic_launcher_round.xml'),
  adaptiveIcon
);

console.log(`App icon generated from: ${logoFile}`);
console.log('Smart Pekua notification icons generated.');

// =========================================
// ANDROID SPLASH SCREEN REDIRECT
// =========================================

let html = fs.readFileSync(htmlFile, 'utf8');

const startMarker = '<!-- SMART PEKUA ANDROID SPLASH START -->';
const endMarker = '<!-- SMART PEKUA ANDROID SPLASH END -->';

const splashBootstrap = `${startMarker}
<script>
(function () {
  try {
    var capacitor = window.Capacitor;

    var isAndroid =
      capacitor &&
      (
        capacitor.getPlatform?.() === 'android' ||
        (
          capacitor.isNativePlatform?.() === true &&
          /Android/i.test(navigator.userAgent)
        )
      );

    var splashKey = 'smart_pekua_android_splash_shown';

    if (
      isAndroid &&
      sessionStorage.getItem(splashKey) !== '1'
    ) {
      sessionStorage.setItem(splashKey, '1');
      window.location.replace('splash.html');
    }
  } catch (error) {
    console.error('Smart Pekua splash redirect:', error);
  }
})();
</script>
${endMarker}`;

const markerPattern =
  /<!-- SMART PEKUA ANDROID SPLASH START -->[\s\S]*?<!-- SMART PEKUA ANDROID SPLASH END -->/g;

html = html.replace(markerPattern, '');

if (!/<\/head>/i.test(html)) {
  throw new Error('Cannot find closing head tag in www/index.html.');
}

html = html.replace(
  /<\/head>/i,
  `${splashBootstrap}\n</head>`
);

fs.writeFileSync(htmlFile, html);

console.log('Android Splash Screen redirect prepared.');

// =========================================
// NATIVE APP INFO BUNDLE INJECTION
// =========================================

html = fs.readFileSync(htmlFile, 'utf8');

const appInfoBundle = 'js/native-app-info.bundle.js';

if (!fs.existsSync(path.join(root, 'www', appInfoBundle))) {
  throw new Error('Native App Info bundle was not generated.');
}

html = html.replace(
  /[ \t]*<script\b[^>]*src=["'](?:\.\/)?js\/native-app-info\.bundle\.js["'][^>]*>\s*<\/script>/gi,
  ''
);

const appInfoScript =
  `    <script type="module" src="${appInfoBundle}"></script>\n`;

if (/<\/body>/i.test(html)) {
  html = html.replace(
    /<\/body>/i,
    appInfoScript + '</body>'
  );
} else {
  throw new Error('Cannot find closing body tag for Native App Info.');
}

fs.writeFileSync(htmlFile, html);


// =========================================
// NATIVE AUTH BRIDGE INJECTION
// =========================================

const accountHtmlFile = path.join(root, 'www/account.html');

if (!fs.existsSync(accountHtmlFile)) {
  throw new Error('Account page not found: www/account.html');
}

const nativeAuthBundle = 'js/native-auth.bundle.js';

if (!fs.existsSync(path.join(root, 'www', nativeAuthBundle))) {
  throw new Error('Native Authentication bundle was not generated.');
}

let accountHtml = fs.readFileSync(accountHtmlFile, 'utf8');

accountHtml = accountHtml.replace(
  /[ \t]*<script\b[^>]*src=["'](?:\.\/)?js\/native-auth\.bundle\.js["'][^>]*>\s*<\/script>/gi,
  ''
);

const nativeAuthScript =
  `    <script type="module" src="${nativeAuthBundle}"></script>\n`;

const accountScriptPattern =
  /<script\b(?=[^>]*src=["'](?:\.\/)?js\/account\.js["'])[^>]*>\s*<\/script>/i;

if (accountScriptPattern.test(accountHtml)) {
  accountHtml = accountHtml.replace(
    accountScriptPattern,
    match => nativeAuthScript + match
  );
} else if (/<\/body>/i.test(accountHtml)) {
  accountHtml = accountHtml.replace(
    /<\/body>/i,
    nativeAuthScript + '</body>'
  );
} else {
  throw new Error(
    'Cannot find account.js script or closing body tag in account.html.'
  );
}

fs.writeFileSync(accountHtmlFile, accountHtml);


// =========================================
// NATIVE PUSH BRIDGE INJECTION
// =========================================

html = fs.readFileSync(htmlFile, 'utf8');

html = html.replace(
  /[ \t]*<script\b[^>]*src=["'](?:\.\/)?js\/native-push\.bundle\.js["'][^>]*>\s*<\/script>/gi,
  ''
);

const nativeScript =
  '    <script type="module" src="js/native-push.bundle.js"></script>\n';

const webPushPattern =
  /<script\b(?=[^>]*src=["'](?:\.\/)?js\/push-notification\.js["'])[^>]*>\s*<\/script>/i;

if (webPushPattern.test(html)) {
  html = html.replace(webPushPattern, match => nativeScript + match);
} else if (/<\/body>/i.test(html)) {
  html = html.replace(/<\/body>/i, nativeScript + '</body>');
} else {
  throw new Error(
    'Cannot find push-notification.js or closing body tag.'
  );
}

fs.writeFileSync(htmlFile, html);

// =========================================
// FINAL CHECKS
// =========================================

const finalHtml = fs.readFileSync(htmlFile, 'utf8');
const finalGradle = fs.readFileSync(appGradle, 'utf8');

if (!finalHtml.includes(startMarker)) {
  throw new Error('Android Splash redirect injection failed.');
}

if (!finalHtml.includes('native-push.bundle.js')) {
  throw new Error('Native FCM Bridge injection failed.');
}

if (!finalHtml.includes('native-app-info.bundle.js')) {
  throw new Error('Native App Info injection failed.');
}
const moreHtml = fs.readFileSync(
  path.join(root, 'www/more.html'),
  'utf8'
);

if (!finalHtml.includes('js/app-version-public.js')) {
  throw new Error('App Version Manager missing from index.html.');
}

if (!moreHtml.includes('js/app-version-public.js')) {
  throw new Error('App Version Manager missing from more.html.');
}

if (!manifest.includes('ic_stat_smartpekua')) {
  throw new Error('Notification icon manifest configuration failed.');
}

if (!finalGradle.includes(`versionCode ${versionCode}`)) {
  throw new Error('Android Version Code configuration failed.');
}

if (!finalGradle.includes(`versionName "${versionName}"`)) {
  throw new Error('Android Version Name configuration failed.');
}


const finalAccountHtml = fs.readFileSync(accountHtmlFile, 'utf8');

if (!finalAccountHtml.includes('native-auth.bundle.js')) {
  throw new Error('Native Authentication Bridge injection failed.');
}

console.log('Native Authentication Bridge verified successfully.');

console.log('Smart Pekua Android preparation completed successfully.');
console.log(`Firebase Android App ID: ${androidClient.client_info.mobilesdk_app_id}`);
console.log(`Final APK Version: ${versionName} (${versionCode})`);
