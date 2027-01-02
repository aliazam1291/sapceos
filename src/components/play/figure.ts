import * as THREE from "three";

/*
 * Ali as a 3D figure: his own character art standing in real depth. Each point
 * of the sheet stands as far forward as tools/figure/relief.py found it, so his
 * parts pass in front of each other as he turns. It is the front of him only:
 * never turn him further than TURN.
 */

/** Feet to hair is 4.18 units; the origin is the top of his head. */
export const FIGURE_HEIGHT = 4.18;
export const TURN = 0.3;

const UNIT = FIGURE_HEIGHT / 1155; // one point of the full-length picture
const SHEET = { x: 185, y: 30, w: 460, h: 1190, points: 2048, cell: 6 };
const DEPTH = [-0.174, 0.523];
const load = (name: string) => new THREE.ImageLoader().loadAsync(`/figure/${name}`) as Promise<HTMLImageElement>;

const vert = `
  attribute float head; uniform vec2 uLook; uniform float uTime;
  varying vec2 vUv; varying vec3 vN, vW, vV; varying float vY;
  void main(){
    vec3 p = position, n = normal; float y = p.y;
    // Broad shoulders over narrow hips.
    float wide = 1.0 + 0.05 * smoothstep(-1.75, -1.25, y) * smoothstep(-0.62, -0.95, y) - 0.06 * smoothstep(-1.5, -1.85, y) * smoothstep(-2.9, -2.2, y);
    p.x *= wide;
    float breath = sin(uTime * 1.5) * smoothstep(-2.0, -1.2, y);
    p.z += breath * 0.012; p.y += breath * 0.006;
    // His head follows you, turning on his neck.
    vec3 neck = vec3(0.0, -0.72, 0.02); vec2 a = uLook * head; vec3 q = p - neck;
    float c = cos(a.x), s = sin(a.x); q.xz = mat2(c, -s, s, c) * q.xz; n.xz = mat2(c, -s, s, c) * n.xz;
    c = cos(a.y); s = sin(a.y); q.yz = mat2(c, s, -s, c) * q.yz;
    p = neck + q;
    vUv = uv; vY = y; vec4 w = modelMatrix * vec4(p, 1.0); vW = w.xyz; vV = cameraPosition - w.xyz; vN = mat3(modelMatrix) * n;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;

const frag = `
  uniform sampler2D uArt, uMask; uniform float uShow, uHas, uTime, uVisor; uniform vec2 uLook;
  varying vec2 vUv; varying vec3 vN, vW, vV; varying float vY;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main(){
    vec2 cell = floor(vec2(vUv.x * 44.0, vUv.y * 112.0));
    float rough = hash(cell);
    // He is built from the floor up.
    float build = mix(-4.5, 0.35, uShow) + (rough - 0.5) * 0.3;
    if (vY > build || uHas < 0.5) discard;
    vec4 c = texture2D(uArt, vUv);
    // The visor closes from the crown down, plate by plate.
    float edge = mix(0.3, -1.45, uVisor) + (rough - 0.5) * 0.16, shut = step(edge, vY);
    if (vUv.y > 0.502) c = mix(c, texture2D(uMask, vec2(vUv.x, vUv.y * 2.0 - 1.0)), shut);
    if (c.a < 0.02) discard;
    vec3 n = normalize(vN), v = normalize(vV);
    // His suit lights breathe, and light slides over him as you move.
    float lamp = smoothstep(0.12, 0.45, c.g - c.r) * smoothstep(0.3, 0.6, c.b);
    vec3 key = normalize(vec3(uLook.x * 2.2 + 0.25, 0.5 - uLook.y, 1.0));
    vec3 col = c.rgb * (0.9 + 0.28 * max(dot(n, key), 0.0)) * (1.0 + lamp * (0.35 + 0.25 * sin(uTime * 2.1 + vY * 3.0)));
    col += c.rgb * pow(max(dot(reflect(-key, n), v), 0.0), 14.0) * 0.5;
    float line = smoothstep(0.09, 0.0, abs(vY - edge)) * smoothstep(0.0, 0.03, uVisor) * smoothstep(1.0, 0.97, uVisor);
    float rise = smoothstep(0.16, 0.0, build - vY) * step(uShow, 0.999);
    col += vec3(0.2, 0.75, 1.0) * line * 1.3 + vec3(0.25, 0.45, 1.0) * rise * 1.6;
    gl_FragColor = vec4(col, c.a);
    #include <colorspace_fragment>
  }`;

export function figureMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: vert,
    fragmentShader: frag,
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uVisor: { value: 1 },
      uLook: { value: new THREE.Vector2() },
      uShow: { value: 1 },
      uHas: { value: 0 },
      uArt: { value: null as THREE.Texture | null },
      uMask: { value: null as THREE.Texture | null },
    },
  });
}

/** The sheet, each point pushed out to where it stands. */
async function shape() {
  const img = await load("ali-depth.png");
  const c = document.createElement("canvas");
  const w = (c.width = img.width), h = (c.height = img.height);
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(img, 0, 0);
  const px = g.getImageData(0, 0, w, h).data;
  const scale = SHEET.h / SHEET.points, width = Math.round(SHEET.w / scale);
  const pos = new Float32Array(w * h * 3), uv = new Float32Array(w * h * 2), head = new Float32Array(w * h), index: number[] = [];
  for (let y = 0, i = 0; y < h; y++)
    for (let x = 0; x < w; x++, i++) {
      const u = (x + 0.5) * SHEET.cell, v = (y + 0.5) * SHEET.cell;
      pos[i * 3] = (u * scale + SHEET.x - 417.5) * UNIT;
      pos[i * 3 + 1] = -(v * scale + SHEET.y - 47) * UNIT;
      // His head is drawn a little flatter, so an ear never stretches as it turns.
      const z = DEPTH[0] + (px[i * 4] / 255) * (DEPTH[1] - DEPTH[0]), k = px[i * 4 + 1] / 255;
      pos[i * 3 + 2] = z + k * (0.12 - z * 0.55);
      uv[i * 2] = u / width;
      uv[i * 2 + 1] = 1 - v / SHEET.points;
      head[i] = k;
      if (x < w - 1 && y < h - 1 && (px[i * 4 + 2] || px[i * 4 + 6] || px[(i + w) * 4 + 2] || px[(i + w) * 4 + 6])) index.push(i, i + w, i + 1, i + 1, i + w, i + w + 1);
    }
  const s = new THREE.BufferGeometry();
  s.setIndex(index);
  s.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  s.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  s.setAttribute("head", new THREE.BufferAttribute(head, 1));
  s.computeVertexNormals();
  s.computeBoundingSphere();
  return s;
}

/** His shape, his face and his visor, ready to draw. */
export async function figure(gl: THREE.WebGLRenderer) {
  const [geometry, ...pictures] = await Promise.all([shape(), load("ali-art.webp"), load("ali-visor.webp")]);
  const [art, mask] = pictures.map((img) => {
    const t = new THREE.Texture(img);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.needsUpdate = true;
    gl.initTexture(t);
    return t;
  });
  return { geometry, art, mask };
}

/** The lit pad he stands on, with his shadow in the middle. */
export function padMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: { value: 0 }, uShow: { value: 1 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uTime, uShow; varying vec2 vUv;
      void main(){
        float r = length(vUv - 0.5) * 2.0;
        float ring = smoothstep(0.022, 0.0, abs(r - 0.74)) + 0.45 * smoothstep(0.012, 0.0, abs(r - 0.86));
        float wave = smoothstep(0.05, 0.0, abs(r - mix(0.74, 1.0, fract(uTime * 0.25)))) * (1.0 - fract(uTime * 0.25)) * 0.5;
        float disc = smoothstep(0.75, 0.73, r);
        vec3 c = vec3(0.008, 0.014, 0.06) + vec3(0.03, 0.07, 0.5) * smoothstep(0.25, 0.75, r) * disc + vec3(0.2, 0.36, 1.0) * (ring + wave);
        float a = max(disc * 0.92, ring + wave + 0.35 * smoothstep(1.0, 0.74, r) * (1.0 - disc));
        gl_FragColor = vec4(c, a * uShow);
        #include <colorspace_fragment>
      }`,
  });
}
