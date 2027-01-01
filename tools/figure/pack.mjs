/*
 * Simplifies and packs a sculpted model into public/figure/<name>.bin.gz.
 *   python tools/figure/sculpt.py <folder> && python tools/figure/head.py <folder> && node tools/figure/pack.mjs <folder> ali
 *   python tools/figure/car.py <body> <wheel>, then pack those as car and wheel
 * Layout: u32 vertices, u32 indices, then planes that each hold the change
 * from the value before: i32 index, i16 x y z, i16 nx ny nz (finer, so paint reflects
 * without bands), i8 part, openness edge sunlight.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";

await Promise.all([MeshoptSimplifier.ready, MeshoptEncoder.ready]);
const dir = process.argv[2];
const name = process.argv[3];
const keep = {
  ali: { suit: 11000, plate: 44000, trim: 13000, light: 5000, skin: 1500, front: 1e6, back: 1e6, visor: 4500, seam: 1400, screen: 300, cloth: 9000 },
  car: { under: 11000, paint: 34000, trim: 7000, light: 2000, tail: 1600, glass: 9000 },
  wheel: { under: 2600, trim: 3000, light: 500 },
}[name];
const P = [], N = [], L = [], I = [];
let base = 0;
for (const f of readdirSync(dir).filter((n) => n.endsWith(".raw")).sort()) {
  const [part, piece] = f.replace(".raw", "").split("-");
  const b = readFileSync(`${dir}/${f}`).buffer.slice(0);
  const [nv, nt] = new Uint32Array(b, 0, 2);
  const pos = new Float32Array(b, 8, nv * 3), nor = new Float32Array(b, 8 + nv * 12, nv * 3), look = new Float32Array(b, 8 + nv * 24, nv * 3), idx = new Uint32Array(b, 8 + nv * 36, nt * 3);
  const [less, err] = keep[piece] * 3 >= idx.length ? [idx, 0] : MeshoptSimplifier.simplifyWithAttributes(idx, pos, 3, nor, 3, [0.35, 0.35, 0.35], null, Math.min(idx.length, keep[piece] * 3), 0.05, ["LockBorder"]);
  const map = new Map();
  for (const i of less) {
    if (!map.has(i)) {
      map.set(i, base + map.size);
      P.push(...[0, 1, 2].map((a) => Math.round(pos[i * 3 + a] * 7000)), Number(part));
      N.push(...[0, 1, 2].map((a) => Math.round(nor[i * 3 + a] * (name === "ali" ? 127 : 4000))));
      L.push(...[0, 1, 2].map((a) => Math.round(look[i + nv * a] * 127)));
    }
    I.push(map.get(i));
  }
  base += map.size;
  console.log(piece, nt, "->", less.length / 3, err.toFixed(4));
}
const index = new Uint32Array(I);
const [remap] = MeshoptEncoder.reorderMesh(index, true, true);
const back = new Uint32Array(base);
remap.forEach((to, from) => (back[to] = from));
const delta = (T, n, get) => {
  const out = new T(n);
  for (let i = 0, last = 0; i < n; i++) {
    const v = get(i);
    out[i] = v - last;
    last = v;
  }
  return Buffer.from(out.buffer);
};
const out = Buffer.concat([
  Buffer.from(new Uint32Array([base, index.length]).buffer),
  delta(Int32Array, index.length, (i) => index[i]),
  ...[0, 1, 2].map((a) => delta(Int16Array, base, (i) => P[back[i] * 4 + a])),
  ...[0, 1, 2].map((a) => delta(Int16Array, base, (i) => N[back[i] * 3 + a])),
  delta(Int8Array, base, (i) => P[back[i] * 4 + 3]),
  ...[0, 1, 2].map((a) => delta(Int8Array, base, (i) => L[back[i] * 3 + a])),
]);
mkdirSync("public/figure", { recursive: true });
const gz = gzipSync(out, { level: 9 });
writeFileSync(`public/figure/${name}.bin.gz`, gz);
console.log(base, "vertices", I.length / 3, "triangles", Math.round(gz.length / 1024), "KB");
