import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const androidDir = join(root, "android");
const sdkCandidates = [
  process.env.ANDROID_HOME,
  process.env.ANDROID_SDK_ROOT,
  join(process.env.LOCALAPPDATA ?? "", "Android", "Sdk"),
  join(process.env.USERPROFILE ?? "", "AppData", "Local", "Android", "Sdk"),
].filter(Boolean);

const androidHome = sdkCandidates.find((path) => existsSync(path));
if (!androidHome) {
  console.error(
    "Android SDK not found. Install Android Studio / SDK and set ANDROID_HOME, then retry.",
  );
  process.exit(1);
}

process.env.ANDROID_HOME = androidHome;
process.env.ANDROID_SDK_ROOT = androidHome;

const isWindows = process.platform === "win32";
const gradlew = join(androidDir, isWindows ? "gradlew.bat" : "gradlew");
const gradleArgs = ["assembleDebug", "--no-daemon"];

console.log(`Using Android SDK: ${androidHome}`);
console.log(`Running: ${gradlew} ${gradleArgs.join(" ")}`);

const result = isWindows
  ? spawnSync("cmd.exe", ["/c", gradlew, ...gradleArgs], {
      cwd: androidDir,
      env: process.env,
      stdio: "inherit",
    })
  : spawnSync(gradlew, gradleArgs, {
      cwd: androidDir,
      env: process.env,
      stdio: "inherit",
    });

if (result.status !== 0) {
  process.exit(result.status ?? 1);
}

const builtApk = join(
  androidDir,
  "app",
  "build",
  "outputs",
  "apk",
  "debug",
  "app-debug.apk",
);
if (!existsSync(builtApk)) {
  console.error(`Gradle finished but APK missing at ${builtApk}`);
  process.exit(1);
}

const outDir = join(root, "release");
mkdirSync(outDir, { recursive: true });
const outApk = join(outDir, "panchapatchi-debug.apk");
copyFileSync(builtApk, outApk);

console.log("");
console.log(`APK ready: ${outApk}`);
console.log("Install on a device/emulator with:");
console.log(`  adb install -r "${outApk}"`);
