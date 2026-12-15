import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const apiDir = path.join(rootDir, "src", "app", "api");
const stashDir = path.join(rootDir, ".api-export-stash");
const nextBin = path.join(rootDir, "node_modules", "next", "dist", "bin", "next");

let stashed = false;

function sleepSync(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function moveDirSafe(src, dst) {
  if (!fs.existsSync(src)) return;
  let lastErr = null;
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      fs.renameSync(src, dst);
      return;
    } catch (err) {
      lastErr = err;
      const code = err?.code;
      if (code === "EPERM" || code === "EBUSY" || code === "EACCES") {
        sleepSync(200 * (attempt + 1));
        continue;
      }
      break;
    }
  }
  // Fallback copy + remove for transient Windows directory locks
  try {
    fs.cpSync(src, dst, { recursive: true, force: true });
    fs.rmSync(src, { recursive: true, force: true, maxRetries: 6, retryDelay: 250 });
  } catch (fallbackErr) {
    throw fallbackErr ?? lastErr;
  }
}

function restoreApiDir() {
  if (stashed && fs.existsSync(stashDir)) {
    if (!fs.existsSync(apiDir)) {
      moveDirSafe(stashDir, apiDir);
    }
    stashed = false;
  }
}

process.on("SIGINT", () => {
  restoreApiDir();
  process.exit(130);
});
process.on("SIGTERM", () => {
  restoreApiDir();
  process.exit(143);
});

try {
  // Recover if an earlier interrupted run left .api-export-stash behind
  if (fs.existsSync(stashDir)) {
    if (!fs.existsSync(apiDir)) {
      moveDirSafe(stashDir, apiDir);
    } else {
      fs.rmSync(stashDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    }
  }

  if (fs.existsSync(apiDir)) {
    moveDirSafe(apiDir, stashDir);
    stashed = true;
  }

  const nextTypesDir = path.join(rootDir, ".next", "types");
  if (fs.existsSync(nextTypesDir)) {
    fs.rmSync(nextTypesDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }

  const res = spawnSync(process.execPath, [nextBin, "build"], {
    cwd: rootDir,
    stdio: "inherit",
    env: {
      ...process.env,
      NEXT_OUTPUT_EXPORT: "1",
      NEXT_PUBLIC_MOBILE_STATIC: "1",
    },
  });

  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
} finally {
  restoreApiDir();
}

const outDownloadsDir = path.join(rootDir, "out", "downloads");
if (fs.existsSync(outDownloadsDir)) {
  fs.rmSync(outDownloadsDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}

const checkFiles = [
  path.join(rootDir, "out", "index.html"),
  path.join(rootDir, "out", "quran", "1", "index.html"),
  path.join(rootDir, "out", "quran", "114", "index.html"),
  path.join(rootDir, "out", "audio", "adzan", "makkah.mp3"),
];

for (const file of checkFiles) {
  if (!fs.existsSync(file)) {
    console.error(`Missing expected mobile export artifact: ${file}`);
    process.exit(1);
  }
}

console.log("Static mobile export completed cleanly in out/.");
