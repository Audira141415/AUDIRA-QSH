import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const typeBuf = Buffer.from(type, "ascii");
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * stride;
    raw[rowStart] = 0;
    rgba.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }
  const compressed = zlib.deflateSync(raw, { level: 9 });

  return Buffer.concat([
    signature,
    makeChunk("IHDR", ihdr),
    makeChunk("IDAT", compressed),
    makeChunk("IEND", Buffer.alloc(0)),
  ]);
}

// Signed distance to rounded box centered at origin
function sdRoundedBox(px, py, bx, by, r) {
  const qx = Math.abs(px) - bx + r;
  const qy = Math.abs(py) - by + r;
  const outX = Math.max(qx, 0);
  const outY = Math.max(qy, 0);
  return Math.hypot(outX, outY) + Math.min(Math.max(qx, qy), 0) - r;
}

const BG = [0x1b, 0x5e, 0x4b, 255]; // #1B5E4B
const GOLD = [0xd9, 0xb1, 0x5f, 255]; // #D9B15F
const CREAM = [0xfa, 0xf7, 0xf0, 255]; // #FAF7F0

function blend(dst, src, alpha) {
  const sa = Math.max(0, Math.min(1, alpha)) * ((src[3] ?? 255) / 255);
  const da = (dst[3] ?? 255) / 255;
  const outA = sa + da * (1 - sa);
  if (outA <= 0) return [0, 0, 0, 0];
  return [
    Math.round((src[0] * sa + dst[0] * da * (1 - sa)) / outA),
    Math.round((src[1] * sa + dst[1] * da * (1 - sa)) / outA),
    Math.round((src[2] * sa + dst[2] * da * (1 - sa)) / outA),
    Math.round(outA * 255),
  ];
}

function renderIcon(size, options = { circleMask: false, transparentBg: false, scaleFactor: 1 }) {
  const rgba = Buffer.alloc(size * size * 4);
  const half = size / 2;
  const s = (size / 512) * (options.scaleFactor ?? 1);
  const cos45 = Math.SQRT1_2;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const px = (x + 0.5 - half) / s;
      const py = (y + 0.5 - half) / s;

      let col = options.transparentBg ? [0, 0, 0, 0] : [...BG];

      // Square 1 (axis-aligned)
      const d1 = Math.abs(sdRoundedBox(px, py, 126, 126, 26)) - 7;
      // Square 2 (rotated 45 deg)
      const rx = px * cos45 + py * cos45;
      const ry = -px * cos45 + py * cos45;
      const d2 = Math.abs(sdRoundedBox(rx, ry, 126, 126, 26)) - 7;
      const dStroke = Math.min(d1, d2);
      if (dStroke < 1) {
        const cov = Math.max(0, Math.min(1, 0.5 - dStroke));
        col = blend(col, GOLD, cov);
      }

      // Outer cream circle r=60
      const distCenter = Math.hypot(px, py);
      const dCream = distCenter - 60;
      if (dCream < 1) {
        const cov = Math.max(0, Math.min(1, 0.5 - dCream));
        col = blend(col, CREAM, cov);
      }

      // Inner emerald dot r=28
      const dInner = distCenter - 28;
      if (dInner < 1) {
        const cov = Math.max(0, Math.min(1, 0.5 - dInner));
        col = blend(col, BG, cov);
      }

      if (options.circleMask) {
        const dMask = Math.hypot(x + 0.5 - half, y + 0.5 - half) - (size * 0.46);
        if (dMask > 0.5) {
          col[3] = 0;
        } else if (dMask > -0.5) {
          col[3] = Math.round(col[3] * (0.5 - dMask));
        }
      }

      const idx = (y * size + x) * 4;
      rgba[idx] = col[0];
      rgba[idx + 1] = col[1];
      rgba[idx + 2] = col[2];
      rgba[idx + 3] = col[3];
    }
  }
  return encodePng(size, size, rgba);
}

const rootDir = process.cwd();
const publicIconsDir = path.join(rootDir, "public", "icons");
fs.mkdirSync(publicIconsDir, { recursive: true });
fs.writeFileSync(path.join(publicIconsDir, "icon-192.png"), renderIcon(192));
fs.writeFileSync(path.join(publicIconsDir, "icon-512.png"), renderIcon(512));
console.log("Generated public/icons/icon-192.png & icon-512.png");

const androidResDir = path.join(rootDir, "android", "app", "src", "main", "res");
if (fs.existsSync(androidResDir)) {
  const densities = [
    { dir: "mipmap-mdpi", launcher: 48, fg: 108 },
    { dir: "mipmap-hdpi", launcher: 72, fg: 162 },
    { dir: "mipmap-xhdpi", launcher: 96, fg: 216 },
    { dir: "mipmap-xxhdpi", launcher: 144, fg: 324 },
    { dir: "mipmap-xxxhdpi", launcher: 192, fg: 432 },
  ];

  for (const d of densities) {
    const outDir = path.join(androidResDir, d.dir);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, "ic_launcher.png"), renderIcon(d.launcher));
    fs.writeFileSync(
      path.join(outDir, "ic_launcher_round.png"),
      renderIcon(d.launcher, { circleMask: true, transparentBg: false, scaleFactor: 0.92 })
    );
    fs.writeFileSync(
      path.join(outDir, "ic_launcher_foreground.png"),
      renderIcon(d.fg, { circleMask: false, transparentBg: true, scaleFactor: 0.68 })
    );
  }

  const valuesDir = path.join(androidResDir, "values");
  fs.mkdirSync(valuesDir, { recursive: true });
  fs.writeFileSync(
    path.join(valuesDir, "ic_launcher_background.xml"),
    `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#1B5E4B</color>\n</resources>\n`,
    "utf8"
  );
  console.log("Generated Android mipmap launcher icons & background color.");
}
