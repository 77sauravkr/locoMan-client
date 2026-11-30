# LocoMan for Android

A Trusted Web Activity: the app opens https://locoman-client.vercel.app full screen using the
phone's browser engine. There is no second code base. A web deploy updates the app too.

## Install on a phone

**[Download LocoMan.apk](https://github.com/77sauravkr/locoMan-client/releases/download/android/LocoMan.apk)** (Android 6 or newer, about 4.5 MB)

1. Open this page on your Android phone and tap the download link.
2. Tap the downloaded file. If Android asks, allow your browser to "install unknown apps", then go back.
3. Tap **Install**. If Play Protect warns about an unknown developer, choose "Install anyway" only
   if you downloaded it from this link.
4. Open LocoMan and log in. It needs Chrome (or another up-to-date browser) on the phone.

To update: the website updates the app by itself. A new APK is needed only when the Android files
change; uninstall the old one first if Android says "App not installed".

iPhone: open https://locoman-client.vercel.app in Safari, Share, Add to Home Screen.

Without the steps below it is a test build and shows an address bar at the top.

## Full screen (one time)

1. Create a signing key. Keep the file and password safe and never commit them:
   `keytool -genkeypair -keystore ~/locoman.keystore -alias locoman -keyalg RSA -keysize 2048 -validity 10000`
2. In the GitHub repository settings add the Actions secrets `ANDROID_KEYSTORE_BASE64`
   (`base64 -i ~/locoman.keystore`) and `ANDROID_KEYSTORE_PASSWORD`.
3. Read the public fingerprint:
   `keytool -list -v -keystore ~/locoman.keystore -alias locoman | grep SHA256`
4. Publish it at `public/.well-known/assetlinks.json`:

```json
[{ "relation": ["delegate_permission/common.handle_all_urls"],
   "target": { "namespace": "android_app", "package_name": "com.sauravkr.locoman",
               "sha256_cert_fingerprints": ["PASTE:THE:FINGERPRINT"] } }]
```

5. Run the workflow again and reinstall.

## iPhone

No separate app: open the site in Safari, Share, Add to Home Screen.

## Play Store

Needs your own Play Console account and an app bundle (`gradle bundleRelease`).
