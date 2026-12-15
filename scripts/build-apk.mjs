import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const androidDir = path.join(rootDir, "android");
const isWin = process.platform === "win32";
const args = process.argv.slice(2);
const isAab = args.includes("--aab");
const isRelease = isAab || args.includes("--release");

const gradleTask = isAab
  ? "bundleRelease"
  : isRelease
  ? "assembleRelease"
  : "assembleDebug";

function runStep(cmd, cmdArgs, cwd = rootDir, extraEnv = {}, useShell = false) {
  const res = spawnSync(cmd, cmdArgs, {
    cwd,
    stdio: "inherit",
    shell: useShell,
    env: {
      ...process.env,
      ...extraEnv,
    },
  });
  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}

runStep(process.execPath, [path.join(rootDir, "scripts", "generate-icons.mjs")]);
runStep(process.execPath, [path.join(rootDir, "scripts", "build-mobile.mjs")]);
runStep(
  process.execPath,
  [path.join(rootDir, "node_modules", "@capacitor", "cli", "bin", "capacitor"), "sync", "android"]
);

const javaHome =
  process.env.JAVA_HOME ||
  (fs.existsSync("E:\\Android Studio\\jbr") ? "E:\\Android Studio\\jbr" : "");
const androidHome =
  process.env.ANDROID_HOME ||
  (fs.existsSync("D:\\Android\\Sdk") ? "D:\\Android\\Sdk" : "");

const gradlew = isWin ? path.join(androidDir, "gradlew.bat") : "./gradlew";
runStep(
  isWin ? "cmd.exe" : gradlew,
  isWin ? ["/c", gradlew, gradleTask] : [gradleTask],
  androidDir,
  {
    ...(javaHome ? { JAVA_HOME: javaHome } : {}),
    ...(androidHome
      ? { ANDROID_HOME: androidHome, ANDROID_SDK_ROOT: androidHome }
      : {}),
  },
  false
);

const artifactCandidates = isAab
  ? [
      path.join(
        androidDir,
        "app",
        "build",
        "outputs",
        "bundle",
        "release",
        "app-release.aab"
      ),
    ]
  : isRelease
  ? [
      path.join(
        androidDir,
        "app",
        "build",
        "outputs",
        "apk",
        "release",
        "app-release.apk"
      ),
      path.join(
        androidDir,
        "app",
        "build",
        "outputs",
        "apk",
        "release",
        "app-release-unsigned.apk"
      ),
    ]
  : [
      path.join(
        androidDir,
        "app",
        "build",
        "outputs",
        "apk",
        "debug",
        "app-debug.apk"
      ),
    ];

const artifactPath = artifactCandidates.find((candidate) => fs.existsSync(candidate));
if (!artifactPath) {
  console.error(`Android build (${gradleTask}) finished but output artifact was not found.`);
  process.exit(1);
}

const sizeMb = (fs.statSync(artifactPath).size / (1024 * 1024)).toFixed(2);
console.log(`\nAndroid artifact ready (${gradleTask}): ${artifactPath} (${sizeMb} MB)`);
