import * as THREE from "three";
import { SKY, TONE } from "./jet";

/** Smooth noise in a small repeating picture: one look-up instead of a page of maths. */
function noise() {
  const n = 128, data = new Uint8Array(n * n);
  let seed = 7;
  for (let i = 0; i < data.length; i++) data[i] = (seed = (seed * 16807) % 2147483647) & 255;
  const t = new THREE.DataTexture(data, n, n, THREE.RedFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

/** Evening above a sea of cloud, drawn on the inside of a ball round the camera. */
export function skyMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    uniforms: { uNoise: { value: noise() }, uWay: { value: 0 }, uSide: { value: new THREE.Vector2() }, uClear: { value: 0 } },
    vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: `
      uniform sampler2D uNoise; uniform float uWay, uClear; uniform vec2 uSide; varying vec3 vD;
      ${SKY}
      float cloud(vec2 p){
        float s = 0.0, a = 0.52; mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
        for (int i = 0; i < 5; i++) { vec2 q = p, c = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f); s += a * texture2D(uNoise, (c + f + 0.5) / 128.0).r; p = m * p; a *= 0.5; }
        return s;
      }
      void main(){
        vec3 d = normalize(vD), c = sky(vec3(d.x, max(d.y, 0.0), d.z));
        // Stars, high up.
        vec2 g = d.xz / (d.y + 0.25) * 70.0, cell = floor(g); float pick = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5);
        c += vec3(0.75, 0.85, 1.0) * smoothstep(0.16, 0.0, length(fract(g) - 0.5)) * step(0.975, pick) * smoothstep(0.18, 0.55, d.y) * 0.9;
        if (d.y < 0.0) {
          float t = (11.0 + uSide.y) / -d.y; vec2 p = (d.xz * t + vec2(uSide.x, -uWay)) * 0.045;
          float a = cloud(p), b = cloud(p + vec2(0.05, -0.45)), lit = clamp((a - b) * 2.6 + 0.42, 0.0, 1.0), sun = pow(max(dot(normalize(vec3(d.x, 0.0, d.z)), vec3(0.1, 0.0, -1.0)), 0.0), 3.0);
          vec3 s = mix(vec3(0.005, 0.009, 0.06), mix(vec3(0.05, 0.09, 0.5), vec3(0.95, 0.24, 0.07), sun * 0.8), lit * smoothstep(0.25, 0.75, a));
          s = mix(vec3(0.002, 0.004, 0.02), s, smoothstep(0.28, 0.52, a));
          c = mix(s, c, smoothstep(40.0, 420.0, t));
        }
        c += vec3(1.0, 0.7, 0.45) * uClear;
        ${TONE}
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
