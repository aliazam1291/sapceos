/*
 * Simplifies and packs the sculpted parts into public/figure/ali.bin.gz.
 *   python tools/figure/sculpt.py <folder> && node tools/figure/pack.mjs <folder>
 * Layout: u32 vertices, u32 indices, then planes that each hold the change
 * from the value before: i32 index, i16 x y z, i8 part nx ny nz openness.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";

await Promise.all([MeshoptSimplifier.ready, MeshoptEncoder.ready]);
const dir = process.argv[2];
const keep = { suit: 9500, plate: 21000, trim: 5000, light: 4200, skin: 6500, hair: 15000, visor: 4500, seam: 1600 };
const P = [], N = [], I = [];
let base = 0;
for (const f of readdirSync(dir).filter((n) => n.endsWith(".raw")).sort()) {
  const [part, name] = f.replace(".raw", "").split("-");
  const b = readFileSync(`${dir}/${f}`).buffer.slice(0);
  const [nv, nt] = new Uint32Array(b, 0, 2);
  const pos = new Float32Array(b, 8, nv * 3), nor = new Float32Array(b, 8 + nv * 12, nv * 3), open = new Float32Array(b, 8 + nv * 24, nv), idx = new Uint32Array(b, 8 + nv * 28, nt * 3);
  const [less, err] = MeshoptSimplifier.simplifyWithAttributes(idx, pos, 3, nor, 3, [0.35, 0.35, 0.35], null, Math.min(idx.length, keep[name] * 3), 0.05, ["LockBorder"]);
  const map = new Map();
  for (const i of less) {
    if (!map.has(i)) {
      map.set(i, base + map.size);
      P.push(...[0, 1, 2].map((a) => Math.round(pos[i * 3 + a] * 7000)), Number(part));
      N.push(...[0, 1, 2].map((a) => Math.round(nor[i * 3 + a] * 127)), Math.round(open[i] * 127));
    }
    I.push(map.get(i));
  }
  base += map.size;
  console.log(name, nt, "->", less.length / 3, err.toFixed(4));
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
  delta(Int8Array, base, (i) => P[back[i] * 4 + 3]),
  ...[0, 1, 2, 3].map((a) => delta(Int8Array, base, (i) => N[back[i] * 4 + a])),
]);
mkdirSync("public/figure", { recursive: true });
const gz = gzipSync(out, { level: 9 });
writeFileSync("public/figure/ali.bin.gz", gz);
console.log(base, "vertices", I.length / 3, "triangles", Math.round(gz.length / 1024), "KB");
