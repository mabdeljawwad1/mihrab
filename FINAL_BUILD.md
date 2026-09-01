# MIHRAB Android TV — Final Build

## Included

- Android TV / WebView application
- Full-screen immersive display
- Automatic start after device boot and after app update
- Screen kept awake while MIHRAB is visible (`FLAG_KEEP_SCREEN_ON`)
- WebViewAssetLoader for reliable local Vite assets
- Arabic-Indic numerals for clock, prayer times, dates and countdowns
- Arabic AM/PM (`ص` / `م`)
- Dashboard layout sized to keep the Dhikr bar from covering prayer cards
- Background image rotation and overlay controls
- Background image upload through the Android document picker (including USB storage when exposed by the TV file picker)
- Multiple background images with enable/disable controls
- Prayer, Adhan and Iqama display modes
- Persistent settings via localStorage
- Persistent background images via IndexedDB
- Android TV launcher support
- Back button disabled for the dedicated display

## Build on Windows

From the project root:

```powershell
npm install
npm run build:android
```

The script builds the React/Vite app, copies `dist` into Android assets, and then runs the Android debug build.

APK output:

```text
android\app\build\outputs\apk\debug\app-debug.apk
```

If PowerShell reports that `gradlew` is not recognized, run the Gradle wrapper from the Android folder with:

```powershell
cd android
.\gradlew.bat assembleDebug
```

The Android Studio embedded JDK should be selected as the Gradle JDK.

## Automatic startup

After installation, launch MIHRAB once manually. Then reboot the TV. The manifest-declared `BootReceiver` listens for:

- `BOOT_COMPLETED`
- `QUICKBOOT_POWERON`
- `MY_PACKAGE_REPLACED`

The receiver launches `MainActivity` automatically.

Some TV manufacturers expose an additional **Auto Start / Start at boot** setting. If the TV blocks third-party boot launches, enable MIHRAB in that setting.

## Screen sleep

MIHRAB uses `WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON` while the activity is visible. This is the Android-supported mechanism for keeping the display awake. It does not use a permanent CPU wake lock.

The TV manufacturer may still enforce a separate Energy Saver or power-off policy outside the application's control.
