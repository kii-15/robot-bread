// A Friendly Robot Trying to Bake Bread — make.fun "One Image" entry.
// Pure Node 22, standard library only. Draws the whole scene procedurally
// (supersampled 2x for anti-aliasing) and writes exactly one 1024x1024 PNG
// to /output/entry.png (MAKEFUN_OUTPUT_DIR overrides /output locally).

import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const S = 2;                 // supersampling factor
const W = 1024 * S, H = 1024 * S;
const px = new Float32Array(W * H * 3);

type RGB = [number, number, number];
const C = (hex: string): RGB => [
  parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16),
];
function blend(x: number, y: number, c: RGB, a = 1) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] += (c[0] - px[i]) * a; px[i + 1] += (c[1] - px[i + 1]) * a; px[i + 2] += (c[2] - px[i + 2]) * a;
}
const X = (v: number) => v * S;
function rect(x: number, y: number, w: number, h: number, c: RGB, a = 1) {
  for (let j = Math.floor(X(y)); j < X(y + h); j++)
    for (let i = Math.floor(X(x)); i < X(x + w); i++) blend(i, j, c, a);
}
function rrect(x: number, y: number, w: number, h: number, r: number, c: RGB, a = 1) {
  for (let j = Math.floor(X(y)); j < X(y + h); j++)
    for (let i = Math.floor(X(x)); i < X(x + w); i++) {
      const u = i / S, v = j / S;
      const dx = Math.max(x + r - u, 0, u - (x + w - r));
      const dy = Math.max(y + r - v, 0, v - (y + h - r));
      if (dx * dx + dy * dy <= r * r) blend(i, j, c, a);
    }
}
function ellipse(cx: number, cy: number, rx: number, ry: number, c: RGB, a = 1) {
  for (let j = Math.floor(X(cy - ry)); j < X(cy + ry); j++)
    for (let i = Math.floor(X(cx - rx)); i < X(cx + rx); i++) {
      const dx = (i / S - cx) / rx, dy = (j / S - cy) / ry;
      if (dx * dx + dy * dy <= 1) blend(i, j, c, a);
    }
}
function circle(cx: number, cy: number, r: number, c: RGB, a = 1) { ellipse(cx, cy, r, r, c, a); }
function line(x1: number, y1: number, x2: number, y2: number, w: number, c: RGB, a = 1) {
  const steps = Math.ceil(Math.hypot(x2 - x1, y2 - y1) * S * 2);
  for (let t = 0; t <= steps; t++) {
    const u = x1 + (x2 - x1) * t / steps, v = y1 + (y2 - y1) * t / steps;
    circle(u, v, w / 2, c, a);
  }
}
function arc(cx: number, cy: number, r: number, a0: number, a1: number, w: number, c: RGB, a = 1) {
  const steps = Math.ceil(Math.abs(a1 - a0) * r * S);
  for (let t = 0; t <= steps; t++) {
    const th = a0 + (a1 - a0) * t / steps;
    circle(cx + r * Math.cos(th), cy + r * Math.sin(th), w / 2, c, a);
  }
}
function heart(cx: number, cy: number, s: number, c: RGB, a = 1) {
  circle(cx - s * 0.42, cy - s * 0.25, s * 0.48, c, a);
  circle(cx + s * 0.42, cy - s * 0.25, s * 0.48, c, a);
  for (let j = 0; j < s * 1.1; j += 0.5) {
    const wHalf = s * 0.85 * (1 - j / (s * 1.25));
    rect(cx - wHalf, cy + j, wHalf * 2, 1, c, a);
  }
}
function vgrad(y0: number, y1: number, top: RGB, bot: RGB) {
  for (let j = Math.floor(X(y0)); j < X(y1); j++) {
    const t = (j / S - y0) / (y1 - y0);
    const c: RGB = [top[0] + (bot[0] - top[0]) * t, top[1] + (bot[1] - top[1]) * t, top[2] + (bot[2] - top[2]) * t];
    for (let i = 0; i < W; i++) blend(i, j, c);
  }
}

/* ---------------- scene ---------------- */
// warm kitchen wall + floor
vgrad(0, 760, C('#f7e3c3'), C('#eecfa3'));
vgrad(760, 1024, C('#b5794a'), C('#8a5630'));
for (let i = 0; i < 8; i++) rect(0, 776 + i * 34, 1024, 3, C('#7a4a28'), 0.55);
for (let i = 0; i < 6; i++) line(i * 190 - 60, 1024, i * 190 + 60, 760, 3, C('#7a4a28'), 0.4);
// wall tiles hint
for (let y = 60; y < 740; y += 86) rect(0, y, 1024, 2, C('#e2c491'), 0.5);

// window with morning sun (left)
rrect(70, 80, 270, 330, 18, C('#8a5630'));
rrect(88, 98, 234, 294, 12, C('#bfe6f2'));
circle(255, 175, 42, C('#ffd94d'));
circle(255, 175, 58, C('#ffe98a'), 0.45);
ellipse(160, 190, 52, 22, C('#ffffff'), 0.9);
ellipse(205, 178, 40, 18, C('#ffffff'), 0.9);
ellipse(150, 350, 120, 42, C('#8fce7a'));
ellipse(285, 365, 90, 36, C('#74bd63'));
rect(196, 98, 10, 294, C('#8a5630'));
rect(88, 238, 234, 10, C('#8a5630'));
// curtains
rrect(70, 80, 46, 330, 16, C('#e26d5c'));
rrect(294, 80, 46, 330, 16, C('#e26d5c'));
for (let i = 0; i < 5; i++) { rect(82 + i * 8, 92, 3, 306, C('#c4503f'), 0.6); rect(306 + i * 8, 92, 3, 306, C('#c4503f'), 0.6); }

// shelf with jars (right)
rect(700, 210, 270, 16, C('#8a5630'));
const jarCols = ['#e26d5c', '#f2b04e', '#7fb069', '#5b8e7d'];
jarCols.forEach((col, i) => {
  const x = 722 + i * 64;
  rrect(x, 140, 46, 70, 9, C('#fdf6e9'), 0.92);
  rrect(x + 5, 168, 36, 38, 7, C(col));
  rect(x + 3, 132, 40, 12, C('#8a5630'));
});
rect(700, 392, 270, 16, C('#8a5630'));
rrect(726, 322, 58, 70, 8, C('#fdf6e9'));           // flour sack
rrect(726, 322, 58, 18, 8, C('#e26d5c'));
circle(755, 366, 13, C('#f2b04e'));
rrect(806, 338, 44, 54, 8, C('#5b8e7d'));           // plant pot
ellipse(828, 318, 26, 20, C('#7fb069'));
ellipse(806, 330, 18, 14, C('#8fce7a'));
ellipse(852, 330, 18, 14, C('#8fce7a'));
rrect(884, 330, 62, 62, 10, C('#f2b04e'));          // honey pot
ellipse(915, 330, 31, 10, C('#d18a26'));

// hanging lamp
line(512, 0, 512, 74, 5, C('#5b4632'));
ellipse(512, 104, 78, 34, C('#e26d5c'));
circle(512, 122, 20, C('#ffe98a'));
circle(512, 150, 120, C('#ffedb0'), 0.16);

// rug
ellipse(512, 940, 380, 62, C('#c4503f'));
ellipse(512, 940, 330, 50, C('#e26d5c'));
ellipse(512, 940, 272, 38, C('#f2b04e'));

/* ---- oven (right of robot) ---- */
rrect(742, 560, 216, 240, 16, C('#4a4e57'));
rrect(742, 560, 216, 44, 16, C('#33373f'));
circle(782, 582, 11, C('#c9ced6')); circle(822, 582, 11, C('#c9ced6'));
circle(862, 582, 11, C('#e26d5c')); circle(902, 582, 11, C('#c9ced6'));
rrect(766, 626, 168, 128, 12, C('#2b2e35'));
rrect(778, 638, 144, 104, 10, C('#ff9a3d'));        // oven glow
ellipse(850, 716, 58, 24, C('#ffb35c'));
ellipse(850, 700, 44, 30, C('#e08a3c'));            // loaf inside
arc(826, 694, 12, Math.PI, 2 * Math.PI, 5, C('#b96a24'));
arc(850, 688, 12, Math.PI, 2 * Math.PI, 5, C('#b96a24'));
arc(874, 694, 12, Math.PI, 2 * Math.PI, 5, C('#b96a24'));
rect(766, 618, 168, 10, C('#c9ced6'));              // handle

/* ---- counter with mixing bowl (left) ---- */
rrect(56, 640, 250, 26, 8, C('#8a5630'));
rect(76, 666, 22, 134, C('#7a4a28')); rect(264, 666, 22, 134, C('#7a4a28'));
ellipse(150, 636, 74, 30, C('#5b8e7d'));            // bowl
ellipse(150, 624, 74, 24, C('#fdf6e9'));            // dough
ellipse(128, 616, 30, 14, C('#fffdf4'));
line(196, 618, 238, 548, 11, C('#c98d54'));         // wooden spoon
ellipse(242, 540, 17, 24, C('#e0aa6e'));
circle(262, 626, 17, C('#ffffff'));                 // egg
circle(292, 630, 15, C('#fff3dd'));
ellipse(96, 648, 40, 9, C('#ffffff'), 0.75);        // flour dust

/* ---- the friendly robot ---- */
const rx = 512;
// legs + feet
rrect(rx - 78, 800, 46, 96, 18, C('#7d8590'));
rrect(rx + 32, 800, 46, 96, 18, C('#7d8590'));
ellipse(rx - 58, 906, 52, 20, C('#4a4e57'));
ellipse(rx + 58, 906, 52, 20, C('#4a4e57'));
// body
rrect(rx - 138, 520, 276, 300, 56, C('#dfe6ec'));
rrect(rx - 138, 520, 276, 300, 56, C('#ffffff'), 0.25);
rrect(rx - 138, 742, 276, 78, 40, C('#b9c6d2'), 0.65);
// apron
rrect(rx - 104, 566, 208, 236, 34, C('#fdf6e9'));
rrect(rx - 104, 566, 208, 44, 22, C('#e26d5c'));
heart(rx, 676, 34, C('#e26d5c'));
rrect(rx - 52, 736, 104, 44, 12, C('#f3e2c7'));     // apron pocket
line(rx - 104, 600, rx - 150, 556, 9, C('#e26d5c'));
line(rx + 104, 600, rx + 150, 556, 9, C('#e26d5c'));
// chest light
circle(rx, 545, 13, C('#7fe0a8'));
circle(rx, 545, 20, C('#7fe0a8'), 0.3);
// neck + head
rect(rx - 34, 486, 68, 44, C('#7d8590'));
rrect(rx - 150, 252, 300, 248, 74, C('#e8eef3'));
rrect(rx - 150, 252, 300, 248, 74, C('#ffffff'), 0.3);
// ears
rrect(rx - 178, 348, 34, 74, 15, C('#f2b04e'));
rrect(rx + 144, 348, 34, 74, 15, C('#f2b04e'));
// antenna with heart light
line(rx, 252, rx, 196, 10, C('#7d8590'));
heart(rx, 168, 30, C('#ff6b81'));
heart(rx, 168, 44, C('#ff6b81'), 0.22);
// face screen
rrect(rx - 118, 292, 236, 168, 58, C('#22303c'));
// happy closed eyes (arcs)
arc(rx - 56, 372, 30, Math.PI * 1.08, Math.PI * 1.92, 13, C('#8ef2ff'));
arc(rx + 56, 372, 30, Math.PI * 1.08, Math.PI * 1.92, 13, C('#8ef2ff'));
// rosy cheeks
ellipse(rx - 88, 414, 24, 14, C('#ff9db0'), 0.85);
ellipse(rx + 88, 414, 24, 14, C('#ff9db0'), 0.85);
// big smile
arc(rx, 398, 44, Math.PI * 0.15, Math.PI * 0.85, 13, C('#8ef2ff'));
// chef hat
ellipse(rx, 246, 118, 34, C('#ffffff'));
circle(rx - 72, 214, 52, C('#ffffff'));
circle(rx, 192, 62, C('#ffffff'));
circle(rx + 72, 214, 52, C('#ffffff'));
rrect(rx - 104, 232, 208, 40, 16, C('#f3e2c7'));
// flour smudge on cheek of shell
ellipse(rx + 128, 452, 26, 15, C('#ffffff'), 0.8);
ellipse(rx - 140, 300, 18, 11, C('#ffffff'), 0.7);

/* arms holding a tray of fresh bread */
line(rx - 132, 586, rx - 216, 690, 44, C('#aebac6'));   // left arm
line(rx + 132, 586, rx + 216, 690, 44, C('#aebac6'));   // right arm
circle(rx - 222, 698, 30, C('#7d8590'));                  // hands (mitts)
circle(rx + 222, 698, 30, C('#7d8590'));
rrect(rx - 252, 664, 60, 62, 20, C('#e26d5c'));           // oven mitts
rrect(rx + 192, 664, 60, 62, 20, C('#e26d5c'));
// tray
ellipse(rx, 706, 238, 30, C('#8a929c'));
ellipse(rx, 698, 238, 28, C('#c9ced6'));
// ONE hilariously lopsided sourdough loaf, proudly presented:
// a huge leaning dome with a sagging side, one ear flopped over.
ellipse(rx - 30, 664, 168, 52, C('#c97c2e'));            // base, wider on the left
ellipse(rx - 52, 622, 138, 66, C('#d98e3b'));            // main dome leaning left
ellipse(rx + 96, 652, 74, 40, C('#d98e3b'));             // sagging bulge on the right
ellipse(rx - 78, 586, 92, 52, C('#eda94f'));             // high proud crown
ellipse(rx - 108, 566, 48, 24, C('#f7c877'), 0.95);      // highlight
ellipse(rx + 128, 618, 40, 22, C('#eda94f'));            // flopped-over ear
arc(rx - 96, 584, 30, Math.PI * 1.02, Math.PI * 1.9, 11, C('#b96a24'));  // scores
arc(rx - 30, 600, 26, Math.PI * 1.05, Math.PI * 1.9, 10, C('#b96a24'));
arc(rx + 40, 624, 20, Math.PI * 1.08, Math.PI * 1.88, 9, C('#b96a24'));
arc(rx + 122, 612, 16, Math.PI * 0.15, Math.PI * 0.95, 8, C('#b96a24'));
// a dusting of flour on the loaf and all over the little baker
for (const [fx, fy, fr] of [[-150, 610, 16], [-60, 556, 13], [30, 590, 11], [150, 648, 12],
  [-120, 520, 15], [118, 540, 13], [-96, 756, 14], [86, 792, 12], [0, 500, 10]] as const)
  ellipse(rx + fx, fy, fr, fr * 0.55, C('#ffffff'), 0.85);
// steam curls
for (const off of [-110, 10, 120]) {
  arc(rx + off - 14, 540, 17, Math.PI * 0.9, Math.PI * 1.9, 8, C('#ffffff'), 0.75);
  arc(rx + off + 14, 496, 15, Math.PI * 1.1, Math.PI * 2.1, 8, C('#ffffff'), 0.6);
}
// floating hearts + sparkles: pure joy
heart(352, 300, 20, C('#ff8fa3'), 0.95);
heart(688, 262, 16, C('#ff8fa3'), 0.9);
heart(724, 356, 13, C('#ffb3c1'), 0.9);
heart(308, 420, 13, C('#ffb3c1'), 0.9);
for (const [sx, sy] of [[398, 190], [640, 168], [756, 470], [268, 520], [606, 96]] as const) {
  line(sx - 14, sy, sx + 14, sy, 6, C('#ffd94d'));
  line(sx, sy - 14, sx, sy + 14, 6, C('#ffd94d'));
  circle(sx, sy, 5, C('#fff3b0'));
}
// flour footprints of a happy baker
ellipse(rx - 150, 936, 26, 10, C('#ffffff'), 0.5);
ellipse(rx + 168, 952, 26, 10, C('#ffffff'), 0.45);

/* ---------------- PNG encode (1024x1024) ---------------- */
const OW = 1024, OH = 1024;
const raw = Buffer.alloc(OH * (1 + OW * 3));
for (let y = 0; y < OH; y++) {
  raw[y * (1 + OW * 3)] = 0;
  for (let x = 0; x < OW; x++) {
    let r = 0, g = 0, b = 0;
    for (let dy = 0; dy < S; dy++) for (let dx = 0; dx < S; dx++) {
      const i = ((y * S + dy) * W + (x * S + dx)) * 3;
      r += px[i]; g += px[i + 1]; b += px[i + 2];
    }
    const o = y * (1 + OW * 3) + 1 + x * 3, n = S * S;
    raw[o] = Math.round(r / n); raw[o + 1] = Math.round(g / n); raw[o + 2] = Math.round(b / n);
  }
}
const crcTable = new Int32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c;
});
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const byte of buf) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(OW, 0); ihdr.writeUInt32BE(OH, 4);
ihdr[8] = 8; ihdr[9] = 2; // 8-bit RGB
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk('IHDR', ihdr),
  chunk('IDAT', deflateSync(raw, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]);

const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'entry.png'), png);
console.log('entry.png written:', png.length, 'bytes,', OW + 'x' + OH);
