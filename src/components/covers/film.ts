/* The dark room the live 3D stands in: lights, a mirror floor, and the finish
 * the still covers have. Shared by the covers (live.ts) and the mess on the
 * home page (sort.ts). */
import * as THREE from "three";
import { bakedRoom } from "@/lib/bakedRoom";
import { ground, light, type Tone } from "./parts";

const grade = () =>
  new THREE.ShaderMaterial({
    uniforms: { t: { value: null }, px: { value: new THREE.Vector2(1, 1) } },
    vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    // The studio's own finish (tools/covers3d/studio.ts), with fewer samples.
    fragmentShader: `varying vec2 u; uniform sampler2D t; uniform vec2 px;
      vec3 wide(float l){ vec2 e = exp2(l) * px; vec3 s = vec3(0.0);
        for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) s += max(textureLod(t, u + vec2(x, y) * e, l).rgb - 0.55, 0.0) * (x == 0 ? 0.5 : 0.25) * (y == 0 ? 0.5 : 0.25);
        return s; }
      void main(){ vec3 c = texture2D(t, u).rgb;
        c += (wide(3.0) * 0.28 + wide(4.0) * 0.26 + wide(5.0) * 0.24 + wide(6.0) * 0.2) * 0.85;
        c *= 1.0 - 0.38 * pow(length((u - vec2(0.55, 0.5)) * vec2(1.05, 1.0)) * 1.2, 2.6);
        c *= 1.06; c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14);
        c = mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
        gl_FragColor = vec4(c + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 120.0, 1.0); }`,
    depthTest: false,
    depthWrite: false,
  });

/** `mirror` is how many dots tall the reflection is. */
export function studio(canvas: HTMLCanvasElement, mirror: number, onLost: () => void) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFShadowMap;
  gl.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), grade()), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const film = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  quad.material.uniforms.t.value = film.texture;
  const lamp = (power: number, at: [number, number, number], shadow: boolean) => {
    const l = new THREE.DirectionalLight("#fff", power);
    l.position.set(...at);
    if (shadow) {
      l.castShadow = true;
      l.shadow.mapSize.setScalar(mirror > 500 ? 2048 : 1024);
      Object.assign(l.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 45 });
      l.shadow.normalBias = 0.04;
      l.shadow.radius = 3;
    }
    scene.add(l);
    return l;
  };
  lamp(1.7, [-6, 14.5, 9.5], true).color.set("#fff1e4");
  lamp(0.4, [1, 16, 3], false).color.set("#c9d4ff");
  const rim = lamp(2.6, [11, 8.5, -8.5], false);

  const rooms = new Map<Tone, THREE.Texture>();
  const room = async (t: Tone) => rooms.get(t) ?? rooms.set(t, await bakedRoom(`/play/room-${t}.webp`, 12)).get(t)!;
  let set: ReturnType<typeof ground> | null = null, tone: Tone | null = null;
  const dress = (t: Tone) => {
    if (t === tone) return;
    tone = t;
    scene.environment = rooms.get(t)!;
    rim.color.set(light[t].edge);
    strike();
    set = ground(t, Math.round(mirror * 1.6), mirror);
    scene.add(set.floor, set.mirror, set.wall);
  };
  const strike = () => {
    if (!set) return;
    scene.remove(set.floor, set.mirror, set.wall);
    for (const m of [set.floor, set.wall]) (m.geometry.dispose(), m.material.dispose());
    set.mirror.geometry.dispose();
    set.mirror.dispose();
    set = null;
  };

  const lost = (e: Event) => {
    e.preventDefault();
    onLost();
  };
  canvas.addEventListener("webglcontextlost", lost);
  return {
    gl, scene, room, dress,
    draw(cam: THREE.Camera) {
      gl.setRenderTarget(film);
      gl.render(scene, cam);
      gl.setRenderTarget(null);
      gl.render(quad, flat);
    },
    resize(w: number, h: number, ratio: number) {
      const W = Math.round(w * ratio), H = Math.round(h * ratio);
      gl.setSize(W, H, false);
      film.setSize(W, H);
      quad.material.uniforms.px.value.set(1 / W, 1 / H);
    },
    /** Every shader is made ready off the main thread, for the picture and for the film. */
    async warm(cam: THREE.Camera) {
      gl.setRenderTarget(film);
      const set = gl.compileAsync(scene, cam);
      // The finish is drawn to the screen, not the film: a different shader, so it is asked for with the screen as its target.
      gl.setRenderTarget(null);
      await Promise.race([Promise.all([set, gl.compileAsync(quad, flat)]), new Promise((r) => setTimeout(r, 5000))]);
    },
    end() {
      canvas.removeEventListener("webglcontextlost", lost);
      strike();
      rooms.forEach((r) => r.dispose());
      film.dispose();
      quad.geometry.dispose();
      quad.material.dispose();
      gl.dispose();
      gl.forceContextLoss();
    },
  };
}
