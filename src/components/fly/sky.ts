import * as THREE from "three";
import { SKY, TONE } from "./jet";

/**
 * Cloud tops as a repeating picture: heaped round puffs at three sizes in red,
 * where there is cloud at all in green. Made once, in about a tenth of a second.
 */
function puffs() {
  const n = 256, data = new Uint8Array(n * n * 4);
  let seed = 7;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const cells = (k: number) => {
    const at = Float32Array.from({ length: k * k * 2 }, next), out = new Float32Array(n * n);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const u = (x / n) * k, v = (y / n) * k, cu = Math.floor(u), cv = Math.floor(v);
        let near = 9;
        for (let j = -1; j < 2; j++)
          for (let i = -1; i < 2; i++) {
            const c = (((cv + j + k) % k) * k + ((cu + i + k) % k)) * 2, dx = cu + i + at[c] - u, dy = cv + j + at[c + 1] - v;
            near = Math.min(near, dx * dx + dy * dy);
          }
        out[y * n + x] = Math.max(0, 1 - near);
      }
    return out;
  };
  const a = cells(7), b = cells(16), c = cells(37), wide = cells(3);
  for (let i = 0; i < n * n; i++) {
    data[i * 4] = 255 * Math.min(1, a[i] * 0.56 + b[i] * 0.29 + c[i] * 0.15);
    data[i * 4 + 1] = 255 * Math.min(1, wide[i]);
    data[i * 4 + 3] = 255;
  }
  const t = new THREE.DataTexture(data, n, n, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

/**
 * Evening above a sea of cloud, drawn on the inside of a ball round the camera.
 * The cloud tops are a landscape: each pixel walks along its line of sight until
 * it meets one, then asks whether the sun reaches that point. `uSpace` climbs
 * from there to orbit: the cloud drops away, the horizon bends, the sky goes black.
 */
export function skyMaterial(steps = 16) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    defines: { STEPS: steps },
    uniforms: { uPuffs: { value: puffs() }, uWay: { value: 0 }, uSide: { value: new THREE.Vector2() }, uClear: { value: 0 }, uSpace: { value: 0 } },
    vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: `
      uniform sampler2D uPuffs; uniform float uWay, uClear, uSpace; uniform vec2 uSide; varying vec3 vD;
      ${SKY}
      // How high the cloud stands here, 0 to 1. Two sizes that never line up.
      float top(vec2 p, float lod){
        vec2 far = textureLod(uPuffs, p * 0.0031 + 0.37, lod - 2.0).rg; float near = textureLod(uPuffs, mat2(0.8, 0.6, -0.6, 0.8) * p * 0.0132, lod).r;
        return clamp((far.r * 0.62 + near * 0.42 - 0.34) * 1.45 * smoothstep(0.02, 0.5, far.g + far.r * 0.3), 0.0, 1.0);
      }
      void main(){
        vec3 d = normalize(vD);
        // The higher, the lower and rounder the edge of the world.
        vec3 w = normalize(vec3(d.x, d.y + uSpace * (0.03 + 0.5 * d.x * d.x), d.z)), c = sky(w);
        float up = max(w.y, 0.0);
        c = mix(c, vec3(0.0015, 0.0025, 0.008), uSpace * smoothstep(0.0, 0.13, up)) + vec3(0.1, 0.32, 1.0) * exp(-up * 30.0) * uSpace * step(0.0, w.y) * 0.55;
        float sun = max(dot(d, SUN), 0.0);
        // Measured on the picture, not the sphere, so it stays round near an edge.
        vec3 o = mat3(viewMatrix) * SUN, q = mat3(viewMatrix) * d;
        c += vec3(1.0, 0.72, 0.42) * smoothstep(0.0165, 0.0135, length(o.xy / o.z - q.xy / q.z)) * step(0.9, sun) * 9.0;
        c += vec3(1.0, 0.8, 0.6) * (pow(sun, 3000.0) * 0.6 + pow(sun, 300.0) * 0.14 + pow(sun, 40.0) * 0.03) * uSpace;
        // First stars, and ice cloud combed thin by the wind.
        vec2 g = d.xz / (d.y + 0.25) * 70.0, cell = floor(g); float pick = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5);
        c += vec3(0.75, 0.85, 1.0) * smoothstep(0.14, 0.0, length(fract(g) - 0.5)) * step(0.98, pick) * smoothstep(0.25, 0.7, d.y) * 0.45;
        if (uSpace > 0.01 && w.y > 0.0) {
          // Out of the air: stars everywhere, a faint band of them, and the moon.
          vec2 f = d.xy / (0.35 - d.z) * 95.0, at = floor(f); float who = fract(sin(dot(at, vec2(41.3, 289.1))) * 43758.5), much = fract(who * 91.7);
          float band = exp(-pow((d.y - 0.42 - d.x * 0.5) * 3.6, 2.0));
          vec2 off = fract(f) - 0.5 - (vec2(fract(who * 17.3), fract(who * 53.9)) - 0.5) * 0.6;
          vec3 s = mix(vec3(0.7, 0.82, 1.0), vec3(1.0, 0.85, 0.7), fract(who * 7.0)) * smoothstep(0.05 + 0.12 * much * much, 0.0, length(off)) * step(0.93 - band * 0.14, who) * (0.15 + much * much * 2.2);
          float dust = texture2D(uPuffs, d.xy * 0.9).r * texture2D(uPuffs, d.xy * 2.3 + 0.3).r;
          s += mix(vec3(0.05, 0.08, 0.24), vec3(0.2, 0.09, 0.16), dust) * band * (0.06 + dust * 0.3);
          vec3 m = mat3(viewMatrix) * normalize(vec3(-0.3, 0.27, -0.9)), v = mat3(viewMatrix) * d; vec2 q2 = (v.xy / v.z - m.xy / m.z) / 0.085; float rr = dot(q2, q2);
          if (v.z < 0.0 && rr < 1.0) {
            vec3 n = vec3(-q2, sqrt(1.0 - rr)); float pits = texture2D(uPuffs, n.xy * 0.33 + 0.1).r * 0.6 + texture2D(uPuffs, n.xy * 0.9).r * 0.4;
            s = vec3(0.62, 0.64, 0.7) * (0.45 + pits * 0.75) * smoothstep(-0.05, 0.75, dot(n, normalize(vec3(0.75, 0.2, 0.45)))) * smoothstep(1.0, 0.96, rr) * 0.75;
          }
          c += s * uSpace * uSpace * smoothstep(0.0, 0.16, w.y);
        }
        if (w.y > 0.0) {
          vec2 p = d.xz / (d.y + 0.12); float ice = texture2D(uPuffs, vec2(p.x * 0.035 + p.y * 0.012, p.y * 0.19)).r * texture2D(uPuffs, p * 0.06 + 0.2).r;
          c += mix(vec3(0.03, 0.04, 0.08), vec3(0.5, 0.2, 0.09), pow(sun, 3.0)) * smoothstep(0.22, 0.6, ice) * smoothstep(0.02, 0.2, d.y) * 0.5 * (1.0 - uSpace);
        } else {
          d = w;
          const float DEEP = 9.0;
          float high = 13.0 + uSide.y + uSpace * uSpace * 190.0, t0 = high / -d.y, t1 = (high + DEEP) / -d.y, grain = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584))));
          vec2 from = vec2(uSide.x, -uWay);
          vec3 haze = sky(normalize(vec3(d.x, 0.015, d.z)));
          float fog = 1.0 - exp(-pow(t0 / (620.0 + uSpace * 3600.0), 1.5));
          if (fog < 0.985 && uSpace < 0.9) {
            float lod = max(0.0, log2(t0 * 0.0062)), t = t0, step_ = (t1 - t0) / float(STEPS), h = 0.0, y = 1.0, was = t0;
            t += step_ * (grain * 0.16 - 0.16);
            for (int i = 0; i < STEPS; i++) {
              was = t; t += step_; y = 1.0 - (t - t0) / (t1 - t0); h = top(d.xz * t + from, lod);
              if (h > y) break;
            }
            // Closer in between the last two steps.
            for (int i = 0; i < 6; i++) { float m = 0.5 * (was + t); y = 1.0 - (m - t0) / (t1 - t0); h = top(d.xz * m + from, lod); if (h > y) t = m; else was = m; }
            vec2 p = d.xz * t + from; h = top(p, lod); float e = 1.6 + t * 0.012;
            vec3 n = normalize(vec3((h - top(p + vec2(e, 0.0), lod)) * DEEP, e, (h - top(p + vec2(0.0, e), lod)) * DEEP));
            // Towards the sun: anything higher in the way?
            float lit = 1.0;
            for (int i = 1; i < 5; i++) { float s = float(i * i) * 2.1; lit = min(lit, 1.0 - clamp((top(p + SUN.xz * s, lod + 0.5) * DEEP - h * DEEP - SUN.y * s * 1.25) * 0.3, 0.0, 1.0)); }
            // Light goes round in cloud: soft on the near side, bright at thin edges facing the sun.
            float wrap = clamp((dot(n, SUN) + 0.35) / 1.35, 0.0, 1.0), thin = pow(sun, 4.0) * smoothstep(0.25, 0.9, h);
            vec3 s = mix(vec3(0.19, 0.085, 0.085), vec3(0.6, 0.235, 0.09), pow(max(dot(normalize(vec3(d.x, 0.0, d.z)), vec3(0.468, 0.0, -0.884)), 0.0), 3.0)) * wrap * wrap * lit * 1.15 + vec3(1.0, 0.4, 0.15) * thin * (0.25 + 0.5 * lit);
            s += mix(vec3(0.005, 0.01, 0.036), vec3(0.022, 0.036, 0.1), smoothstep(0.0, 0.85, h)) * (0.65 + 0.35 * n.y);
            // Down in the gaps: blue evening air.
            s = mix(vec3(0.003, 0.007, 0.03), s, smoothstep(0.0, 0.22, h));
            c = mix(s, haze, fog);
          } else c = haze;
          if (uSpace > 0.3) {
            // From up here it is blue: sea, and white weather drawn out by the wind.
            vec2 p = (d.xz * t0 + from) * 0.00042; float bent = texture2D(uPuffs, p * 0.9).r;
            p += vec2(bent, texture2D(uPuffs, p * 0.7 + 0.4).r) * 0.22;
            float much = textureLod(uPuffs, p, 1.0).r * 0.6 + textureLod(uPuffs, p * vec2(5.3, 2.9) + bent * 0.4, 0.0).r * 0.28 + textureLod(uPuffs, p * vec2(17.0, 11.0), 0.0).r * 0.16, white = smoothstep(0.66, 0.98, much);
            float day = 0.35 + 0.65 * smoothstep(-0.5, 0.9, dot(normalize(vec3(d.x, 0.0, d.z)), vec3(0.468, 0.0, -0.884)));
            vec3 e = mix(vec3(0.006, 0.035, 0.13), vec3(0.42, 0.44, 0.5), white) * day;
            // Sun on the water, and air between here and the edge.
            e += vec3(1.0, 0.6, 0.3) * pow(max(dot(vec3(d.x, -d.y, d.z), SUN), 0.0), 26.0) * 0.5 * (1.0 - white);
            e = mix(e, vec3(0.05, 0.17, 0.52), exp(d.y * 11.0) * 0.85);
            c = mix(c, e, smoothstep(0.3, 0.85, uSpace));
          }
        }
        c += vec3(1.0, 0.7, 0.45) * uClear;
        ${TONE}
      }`,
  });
}

/** One mountain: a ridged heap, 120 across and about 60 high, standing in the cloud. */
export function peakGeometry() {
  const n = 88, wide = 120;
  const hash = (x: number, y: number) => {
    const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const noise = (x: number, y: number) => {
    const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
    return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
  };
  const g = new THREE.PlaneGeometry(wide, wide, n, n).rotateX(-Math.PI / 2), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    // Bent first, so the ridges wander.
    const a = x / 34 + noise(x / 20, z / 20) * 0.7, b = z / 34 + noise(z / 20 + 9, x / 20) * 0.7;
    let h = 0, much = 1, size = 1, edge = 1;
    for (let o = 0; o < 5; o++) {
      const k = 1 - Math.abs(noise(a * size + o * 7, b * size + o * 3) * 2 - 1);
      h += k * k * much * edge;
      edge = Math.min(1, k * 1.3);
      much *= 0.5;
      size *= 2.05;
    }
    const r = Math.hypot(x, z * 0.85) / (wide / 2);
    p.setY(i, Math.max(0, 1 - r) ** 1.25 * (30 + h * 26));
  }
  g.computeVertexNormals();
  return g;
}

export function peakMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    vertexShader: `varying vec3 vP, vN, vO; void main(){ vO = position; vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }`,
    uniforms: { uDeck: { value: 0 } },
    fragmentShader: `
      varying vec3 vP, vN, vO; uniform float uDeck;
      ${SKY}
      float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y); }
      void main(){
        float a = noise(vO.xz * 0.8 + vO.y * 0.5), b = noise(vO.zy * vec2(2.2, 1.1) + vO.x);
        vec3 n = normalize(normalize(vN) + vec3(a - 0.5, 0.0, b - 0.5) * 0.55), view = vP - cameraPosition; float far = length(view);
        // Snow lies where it is not too steep, and lower on the shaded side.
        float snow = smoothstep(0.42, 0.62, n.y + (a - 0.5) * 0.25 + (vO.y - 30.0) * 0.007);
        float lit = max(dot(n, SUN) * 1.1 + 0.08, 0.0);
        vec3 base = mix(mix(vec3(0.05, 0.042, 0.05), vec3(0.11, 0.085, 0.08), b), vec3(0.72, 0.76, 0.86), snow);
        vec3 c = base * (vec3(1.5, 0.66, 0.3) * lit + vec3(0.07, 0.1, 0.24) * (0.45 + 0.55 * n.y));
        float fog = 1.0 - exp(-pow(far / 560.0, 1.5));
        c = mix(c, sky(normalize(vec3(view.x, 0.015 * far, view.z))), fog);
        ${TONE}
        // Its foot is lost in the cloud.
        gl_FragColor.a = smoothstep(-20.0, -10.0, vP.y + uDeck + (noise(vP.xz * 0.09) - 0.5) * 9.0) * smoothstep(900.0, 700.0, far);
      }`,
  });
}

/** The last target: one long knot that can also lie as a clean ring. */
export function messGeometry() {
  const n = 900, m = 8, r = 0.16;
  const line = (f: (t: number) => THREE.Vector3) => {
    const pos: number[] = [], nor: number[] = [], p = new THREE.Vector3(), go = new THREE.Vector3(), side = new THREE.Vector3(1, 0, 0), up = new THREE.Vector3();
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * Math.PI * 2;
      p.copy(f(t));
      go.copy(f(t + 0.002)).sub(f(t - 0.002)).normalize();
      side.addScaledVector(go, -side.dot(go)).normalize();
      up.crossVectors(go, side);
      for (let j = 0; j < m; j++) {
        const a = (j / m) * Math.PI * 2, x = Math.cos(a), y = Math.sin(a);
        const d = [side.x * x + up.x * y, side.y * x + up.y * y, side.z * x + up.z * y];
        pos.push(p.x + d[0] * r, p.y + d[1] * r, p.z + d[2] * r);
        nor.push(...d);
      }
    }
    return [pos, nor];
  };
  const [pos, nor] = line((t) => new THREE.Vector3(Math.sin(7 * t + 1) + 0.55 * Math.sin(13 * t), Math.sin(9 * t + 2.2) + 0.55 * Math.cos(11 * t), Math.cos(8 * t) + 0.55 * Math.sin(17 * t + 0.6)).multiplyScalar(4.1));
  const [pos2, nor2] = line((t) => new THREE.Vector3(Math.cos(t) * 7.5, Math.sin(t) * 7.5, 0));
  const index: number[] = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) index.push(i * m + j, i * m + ((j + 1) % m), (i + 1) * m + j, (i + 1) * m + j, i * m + ((j + 1) % m), (i + 1) * m + ((j + 1) % m));
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("ring", new THREE.Float32BufferAttribute(pos2, 3));
  g.setAttribute("ringN", new THREE.Float32BufferAttribute(nor2, 3));
  g.setIndex(index);
  return g;
}

export function messMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uSorted: { value: 0 }, uTime: { value: 0 } },
    vertexShader: `
      attribute vec3 ring, ringN; uniform float uSorted, uTime; varying vec3 vN, vV;
      void main(){
        float k = smoothstep(0.0, 1.0, uSorted); vec3 p = position * (1.0 + 0.05 * sin(uTime * 2.0 + position.x)) ;
        p = mix(p, ring, k); vec4 w = modelMatrix * vec4(p, 1.0); vV = cameraPosition - w.xyz; vN = mat3(modelMatrix) * mix(normal, ringN, k); gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: `
      uniform float uSorted; varying vec3 vN, vV;
      ${SKY}
      void main(){
        vec3 n = normalize(vN), v = normalize(vV), r = reflect(-v, n); float f = abs(dot(n, v));
        vec3 c = vec3(0.55, 0.11, 0.03) * (0.25 + 0.75 * max(n.y * 0.5 + 0.5, 0.0)) + sky(vec3(r.x, abs(r.y), r.z)) * (0.08 + 0.7 * pow(1.0 - f, 4.0));
        c = mix(c, vec3(0.3, 0.5, 2.4) + f, uSorted);
        ${TONE}
      }`,
  });
}
