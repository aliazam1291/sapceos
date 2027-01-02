/* The photo studio the covers are shot in: a dark stage with a coloured light
 * behind, strips of light to reflect, and a polished floor. It is sampled many
 * times over, so shadows, edges and reflections come out soft. */
import * as THREE from "three";
import { ground, light, room, type Shot } from "../../src/components/covers/parts";

export const W = 1200, H = 796;
const gl = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
gl.setSize(W, H);
gl.shadowMap.enabled = true;
gl.shadowMap.type = THREE.PCFShadowMap;
gl.domElement.id = "shot";
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), stage = new THREE.Scene().add(quad);
const pass = (fragmentShader: string, more: THREE.ShaderMaterialParameters = {}) => new THREE.ShaderMaterial({ uniforms: { t: { value: null }, n: { value: 1 } }, vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }", fragmentShader, depthTest: false, depthWrite: false, ...more });
const add = pass("varying vec2 u; uniform sampler2D t; void main(){ gl_FragColor = vec4(min(texture2D(t, u).rgb, vec3(12.0)), 1.0); }", { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
const keep = pass("varying vec2 u; uniform sampler2D t; uniform float n; void main(){ gl_FragColor = vec4(texture2D(t, u).rgb / n, 1.0); }");
const show = pass(`varying vec2 u; uniform sampler2D t;
  vec3 wide(float l){ vec2 e = exp2(l) / vec2(${W}.0, ${H}.0); vec3 s = vec3(0.0); float w = 0.0;
    for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) { float k = exp(-float(x * x + y * y) * 0.5); s += k * max(textureLod(t, u + vec2(x, y) * e * 0.75, l).rgb - 0.55, 0.0); w += k; } return s / w; }
  void main(){ vec3 c = textureLod(t, u, 0.0).rgb;
    // Bright things light the air round them.
    c += (wide(3.0) * 0.28 + wide(4.0) * 0.26 + wide(5.0) * 0.24 + wide(6.0) * 0.2) * 0.85;
    c *= 1.0 - 0.38 * pow(length((u - vec2(0.55, 0.5)) * vec2(1.05, 1.0)) * 1.2, 2.6);
    c *= 1.06; c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14);
    c = mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
    gl_FragColor = vec4(c + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 120.0, 1.0); }`);

/** Evenly scattered numbers in 0..1. */
const halton = (i: number, b: number) => { let f = 1, r = 0; for (i++; i > 0; i = Math.floor(i / b)) r += (f /= b) * (i % b); return r; };

export function shoot(s: Shot, samples = Number(new URLSearchParams(location.search).get("n") ?? 64)) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(s.fov ?? 24, W / H, 1, 80);
  const eye = new THREE.Vector3(...(s.eye ?? [0, 3.7, 17.5])), look = new THREE.Vector3(...(s.look ?? [0, 2.05, 0]));
  const l = light[s.tone];
  scene.environment = room(gl, s.tone).texture;
  scene.environmentIntensity = 1;
  const { floor, mirror, wall } = ground(s.tone, W, H);
  scene.add(floor, mirror, wall, ...s.things);
  const lamp = (power: number, color: string, size: number) => {
    const l = new THREE.DirectionalLight(color, power);
    l.castShadow = true;
    l.shadow.mapSize.set(size, size);
    Object.assign(l.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 60 });
    l.shadow.normalBias = 0.03;
    l.shadow.radius = 1.5;
    scene.add(l, l.target);
    return l;
  };
  const key = lamp(1.7, "#fff1e4", 2048), dome = lamp(0.45, "#c9d4ff", 1024), rim = lamp(3.4, l.edge, 1024);
  const one = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType }), sum = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, depthBuffer: false });
  gl.setRenderTarget(sum);
  gl.setClearColor(0, 0);
  gl.clear();
  const right = new THREE.Vector3(), up = new THREE.Vector3(), far = eye.distanceTo(look);
  for (let i = 0; i < samples; i++) {
    const a = halton(i, 2), b = halton(i, 3), c = halton(i, 5), d = halton(i, 7);
    key.position.set(-9 + a * 6, 13 + b * 3, 7 + b * 5);
    const r = Math.sqrt(c), t = d * Math.PI * 2;
    dome.position.set(Math.cos(t) * r * 20, Math.sqrt(1 - c) * 20 + 1.5, Math.sin(t) * r * 20 + 2);
    rim.position.set(9 + b * 4, 7 + c * 3, -10 + a * 3);
    // Never quite flat, so what stands in it softens with height.
    mirror.rotation.set(-Math.PI / 2 + (halton(i, 17) - 0.5) * 0.045, (halton(i, 19) - 0.5) * 0.03, 0);
    cam.position.copy(eye);
    cam.lookAt(look);
    cam.updateMatrixWorld();
    // A small lens: only what stands at the middle is quite sharp.
    const e = cam.projectionMatrix, lens = 0.09, lx = (halton(i, 11) - 0.5) * lens, ly = (halton(i, 13) - 0.5) * lens;
    right.setFromMatrixColumn(cam.matrixWorld, 0);
    up.setFromMatrixColumn(cam.matrixWorld, 1);
    cam.position.addScaledVector(right, lx).addScaledVector(up, ly);
    cam.setViewOffset(W, H, a - 0.5, b - 0.5, W, H);
    cam.updateProjectionMatrix();
    e.elements[8] -= (lx / far) * e.elements[0];
    e.elements[9] -= (ly / far) * e.elements[5];
    cam.projectionMatrixInverse.copy(e).invert();
    gl.setRenderTarget(one);
    gl.setClearColor(0, 1);
    gl.clear();
    gl.render(scene, cam);
    add.uniforms.t.value = one.texture;
    quad.material = add;
    gl.autoClear = false;
    gl.setRenderTarget(sum);
    gl.render(stage, flat);
    gl.autoClear = true;
  }
  const whole = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  keep.uniforms.t.value = sum.texture;
  keep.uniforms.n.value = samples;
  quad.material = keep;
  gl.setRenderTarget(whole);
  gl.render(stage, flat);
  show.uniforms.t.value = whole.texture;
  quad.material = show;
  gl.setRenderTarget(null);
  gl.render(stage, flat);
  one.dispose();
  sum.dispose();
  whole.dispose();
  mirror.dispose();
  scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } });
  key.dispose();
  dome.dispose();
  rim.dispose();
  return gl.domElement;
}
