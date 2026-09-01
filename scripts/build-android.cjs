const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const root = path.resolve(__dirname, "..");
const androidAssets = path.join(root, "android", "app", "src", "main", "assets");
const dist = path.join(root, "dist");

console.log("Building MIHRAB web app...");
execSync(process.platform === "win32" ? "npm.cmd run build" : "npm run build", {
  cwd: root,
  stdio: "inherit",
});

fs.rmSync(androidAssets, { recursive: true, force: true });
fs.mkdirSync(androidAssets, { recursive: true });

function copyRecursive(src, dst) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dst, { recursive: true });
    for (const name of fs.readdirSync(src)) {
      copyRecursive(path.join(src, name), path.join(dst, name));
    }
  } else {
    fs.copyFileSync(src, dst);
  }
}

copyRecursive(dist, androidAssets);
console.log("MIHRAB web build copied to Android assets.");

const androidDir = path.join(root, "android");
const gradleCommand = process.platform === "win32" ? "gradlew.bat assembleDebug" : "./gradlew assembleDebug";

console.log("Building MIHRAB Android APK...");
execSync(gradleCommand, {
  cwd: androidDir,
  stdio: "inherit",
});

const apkPath = path.join(
  androidDir,
  "app",
  "build",
  "outputs",
  "apk",
  "debug",
  "app-debug.apk",
);

console.log(`APK ready: ${apkPath}`);
