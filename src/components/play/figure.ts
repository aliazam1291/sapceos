import * as THREE from "three";
import { PAINTS } from "./paints";

/*
 * Ali's standing figure: a shape made from his own character picture by
 * tools/figure/body.py, coloured by that same picture (tools/figure/paint.py)
 * and lit in one shader, so he looks the same in the rings, on the road and on
 * every page that shows him. Each point carries how open it is, what it follows
 * (the head above 0, the waving arm below) and how well the picture sees it.
 */
const figureVert = `
  attribute vec4 extra;
  uniform float uTime, uWave; uniform vec2 uLook;
  varying vec3 vN, vW, vV, vP, vO; varying float vOpen, vFront, vHead, vPart;
  vec3 turn(vec3 p, vec3 o, vec3 k, float a){ p -= o; float c = cos(a), s = sin(a); return o + p * c + cross(k, p) * s + k * dot(k, p) * (1.0 - c); }
  vec3 spin(vec3 n, vec3 k, float a){ return turn(n, vec3(0.0), k, a); }
  // His build. The generated shape came out slight, with a pinched waist and wide
  // hips; this gives him broad shoulders, a deep chest, a straight waist, narrow
  // hips and stronger arms. Returns the new x and z, and how much each was scaled.
  float ramp(float a, float b, float y){ return smoothstep(0.0, 1.0, (y - a) / (b - a)); }
  vec4 build(vec3 p){
    float x = p.x + 0.027, wide = abs(x), y = p.y;
    float s = 1.0 + 0.24 * ramp(-0.78, -1.05, y) + 0.04 * ramp(-1.25, -1.42, y);
    s = mix(mix(mix(s, 0.98, ramp(-1.38, -1.85, y)), 0.88, ramp(-1.85, -2.2, y)), 1.0, ramp(-2.35, -3.0, y));
    // Beyond this line it is an arm, which moves out with the shoulder and thickens.
    float edge = mix(mix(0.365, 0.53, clamp((-1.35 - y) / 0.7, 0.0, 1.0)), 0.52, ramp(-2.1, -2.3, y));
    float soft = mix(0.05, 0.008, ramp(-1.25, -1.45, y));
    float arm = smoothstep(edge - soft, edge + soft, wide) * ramp(-1.2, -1.42, y) * step(-2.66, y);
    // The waving arm is already marked; its fingers rest on his thigh.
    if (x < 0.0 && y < -2.1) arm = step(0.5, -extra.z);
    // The other hand is a piece of its own.
    if (x > 0.0 && y < -1.9) arm = max(arm * step(-2.1, y), step(1.5, extra.x));
    float mid = mix(0.535, 0.68, clamp((-1.4 - y) / 0.6, 0.0, 1.0)) - 0.06 * ramp(-2.1, -2.5, y);
    float there = mid + mix(0.105, 0.05, ramp(-1.5, -2.4, y)) + (wide - mid) * 1.14;
    float deep = mix(1.0 + 0.12 * ramp(-0.85, -1.15, y) * ramp(-2.1, -1.6, y), 1.1, arm);
    return vec4(sign(x) * mix(wide * s, there, arm) - 0.027, p.z * deep, mix(s, 1.14, arm), deep);
  }
  vec3 built(vec3 p){ vec4 b = build(p); return vec3(b.x, p.y, b.y); }
  void main(){
    vec3 p = position, n = normal; vO = normal; vP = position; vOpen = extra.y; vFront = extra.w; vHead = max(extra.z, 0.0); vPart = extra.x;
    vec4 b = build(p);
    vec2 lean = (build(p + vec3(0.0, 0.004, 0.0)).xy - b.xy) / 0.004;
    n.xz /= b.zw; n.y -= dot(n.xz, clamp(lean, -1.5, 1.5)); n = normalize(n);
    p.xz = b.xy;
    // A smaller head on wider shoulders.
    p = mix(p, vec3(-0.02, -0.74, -0.06) + (p - vec3(-0.02, -0.74, -0.06)) * 0.95, vHead);
    // He stands with his head level (it is tilted in the picture).
    vec3 level = vec3(-0.02, -0.78, 0.0);
    p = turn(p, level, vec3(0.0, 0.0, 1.0), -0.13 * vHead); n = spin(n, vec3(0.0, 0.0, 1.0), -0.13 * vHead);
    // Breathing.
    p += n * smoothstep(-1.7, -1.3, p.y) * smoothstep(-0.9, -1.1, p.y) * 0.006 * sin(uTime * 1.6);
    // The head looks at the pointer.
    vec3 neck = vec3(-0.02, -0.72, -0.08);
    p = turn(p, neck, vec3(1.0, 0.0, 0.0), uLook.y * vHead); n = spin(n, vec3(1.0, 0.0, 0.0), uLook.y * vHead);
    p = turn(p, neck, vec3(0.0, 1.0, 0.0), uLook.x * vHead); n = spin(n, vec3(0.0, 1.0, 0.0), uLook.x * vHead);
    // His right arm comes up and waves from the elbow.
    float arm = max(-extra.z, 0.0);
    if (arm > 0.0 && uWave > 0.0) {
      vec3 z = vec3(0.0, 0.0, 1.0), along = normalize(vec3(-0.13, -0.99, 0.06));
      // The palm turns to face you.
      float palm = -1.3 * uWave * smoothstep(-1.62, -2.05, position.y);
      p = turn(p, built(vec3(-0.66, -1.75, 0.0)), along, palm); n = spin(n, along, palm);
      float fore = smoothstep(-1.4, -1.62, position.y) * uWave;
      float a = -(2.0 + 0.2 * sin(uTime * 6.0)) * fore;
      p = turn(p, built(vec3(-0.6, -1.5, -0.07)), z, a); n = spin(n, z, a);
      float up = -0.62 * uWave * arm;
      p = turn(p, built(vec3(-0.44, -1.12, -0.08)), z, up); n = spin(n, z, up);
    }
    vec4 w = modelMatrix * vec4(p, 1.0);
    vW = w.xyz; vV = cameraPosition - w.xyz; vN = mat3(modelMatrix) * n;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;

const NOISE = `
  float hash(vec3 p){ return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.5); }
  float noise(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); vec2 e = vec2(0.0, 1.0);
    return mix(mix(mix(hash(i), hash(i+e.yxx), f.x), mix(hash(i+e.xyx), hash(i+e.yyx), f.x), f.y), mix(mix(hash(i+e.xxy), hash(i+e.yxy), f.x), mix(hash(i+e.xyy), hash(i+e.yyy), f.x), f.y), f.z); }`;

const figureFrag = `
  uniform sampler2D uSkin; uniform float uShow, uHas, uTime; varying vec3 vN, vW, vV, vP, vO; varying float vOpen, vFront, vHead, vPart;
  ${NOISE}
  // A dark room: one soft white panel above, blue light behind and low.
  vec3 room(vec3 r, float soft){
    vec3 c = mix(vec3(0.012, 0.016, 0.04), vec3(0.05, 0.07, 0.17), 0.5 + 0.5 * r.y);
    float top = smoothstep(0.55 - soft, 0.75 + soft, dot(r, normalize(vec3(0.35, 0.75, 0.6))));
    float strip = smoothstep(0.16 + soft, 0.06, abs(r.x + 0.62)) * smoothstep(-0.5, 0.1, r.y) * smoothstep(-0.3, 0.3, r.z);
    float back = smoothstep(0.1 - soft, 0.9, -r.z);
    return c + vec3(1.0, 0.98, 0.95) * top * 1.5 + vec3(0.45, 0.58, 1.0) * strip * 0.9 + vec3(0.1, 0.2, 1.0) * back * 0.5;
  }
  void main(){
    // He is built from the boots up.
    float line = vP.y + 4.3 - uShow * 4.5;
    if (line > 0.0 || uHas < 0.5) discard;
    vec3 n = normalize(vN), v = normalize(vV), r = reflect(-v, n);
    float head = smoothstep(0.05, 0.3, vHead), behind = smoothstep(0.0, -0.15, vP.z);
    // Where this point is in the picture: full length on the left of the
    // sheet, sharper from the chest up on the right.
    // Round the side of his head it reaches a little further in, off the outline.
    float seen = vFront;
    vec2 m = vec2((vP.x + 0.027) * mix(1.0, 0.9, head * (1.0 - seen)) / 2.12 - 0.0127, vP.y / 2.12 + 0.9737);
    vec2 px = vec2(554.436 * m.x + 1.415 * m.y + 421.766, -0.95 * m.x - 569.947 * m.y + 613.912);
    vec2 low = vec2(px.x - 170.0, px.y - 30.0), hi = vec2(2.0971 * px.x + 8.24, 2.1013 * px.y - 100.7);
    vec2 sheet = vec2(1280.0, 1264.0), dx = dFdx(px) / sheet, dy = dFdy(px) / sheet;
    vec3 a = textureGrad(uSkin, vec2(low.x, 1264.0 - low.y) / sheet, dx, dy).rgb;
    vec3 b = textureGrad(uSkin, vec2(hi.x, 1264.0 - hi.y) / sheet, dx * 2.1, dy * 2.1).rgb;
    // His head has a sheet of its own, with the skin carried on behind the collar.
    vec2 own = clamp(hi - vec2(660.0, 0.0), vec2(4.0), vec2(436.0, 456.0)) + vec2(840.0, 804.0);
    b = mix(b, textureGrad(uSkin, vec2(own.x, 1264.0 - own.y) / sheet, dx * 2.1, dy * 2.1).rgb, head * smoothstep(-0.82, -0.72, vP.y));
    vec3 pic = mix(a, b, max(head, smoothstep(770.0, 700.0, hi.y) * smoothstep(530.0, 560.0, hi.x) * smoothstep(1230.0, 1200.0, hi.x)));
    // What the picture cannot see: more of the suit, and his hair at the back.
    float grain = noise(vP * 95.0);
    vec3 plain = vec3(0.013, 0.0135, 0.016) * (0.75 + 0.5 * grain);
    vec2 lock = clamp(vec2(atan(vP.x + 0.02, -vP.z - 0.1) * 0.28 + 0.5 + 0.02 * sin(vP.y * 30.0), 0.05 - vP.y * 1.25), 0.02, 0.98);
    vec3 hair = textureGrad(uSkin, vec2(526.0 + 288.0 * lock.x, 1264.0 - 816.0 - 288.0 * lock.y) / sheet, dx * 1.4, dy * 1.4).rgb * 0.5;
    // The back of the suit wears the same plates, except at the collar and knees.
    float plates = smoothstep(-0.05, -0.45, vO.z) * smoothstep(0.52, 0.47, m.y) * smoothstep(0.0, 0.06, abs(m.y + 0.47) - 0.13);
    plain = mix(plain, pic * 0.85, plates);
    // Across and down his face in mm, as in tools/figure/face.py. Past the edge
    // of the picture, his cheeks, ears and neck are skin, with the beard running
    // from the jaw up into the sideburns.
    float gx = hi.x - 660.0, cx = 221.0 + (hi.y - 262.0) * 0.08, across = gx - cx;
    float du = abs(across) / 1.515, dv = (hi.y - 219.0 + 0.147 * across) / 1.515;
    float shown = smoothstep(0.3, 0.8, seen) * (1.0 - smoothstep(0.17, 0.12, vP.z) * smoothstep(44.0, 54.0, dv)), lum = dot(pic, vec3(0.3, 0.6, 0.1));
    float side = head * (1.0 - shown) * smoothstep(-16.0, -6.0, dv) * smoothstep(-0.02, 0.05, vP.z + 0.13 * smoothstep(20.0, 34.0, dv)) * smoothstep(122.0, 108.0, dv) * (1.0 - smoothstep(78.0, 86.0, du) * smoothstep(46.0, 60.0, dv));
    side *= 1.0 - smoothstep(0.1, 0.03, lum) * smoothstep(30.0, 12.0, dv);
    float jaw = 60.0 + 42.0 * smoothstep(0.08, 0.34, vP.z);
    float hairs = noise(vec3(vP.z * 150.0 + vP.y * 50.0, vP.y * 60.0, vP.x * 50.0));
    float burn = smoothstep(jaw + 4.0, jaw - 4.0, dv + 5.0 * hairs - 2.5) * smoothstep(0.125, 0.155, vP.z + 0.02 * hairs - 0.0006 * (dv - 20.0)) * max(smoothstep(0.24, 0.2, vP.z), smoothstep(30.0, 52.0, dv)) * (1.0 - smoothstep(80.0, 88.0, du));
    vec3 flesh = mix(vec3(0.6, 0.31, 0.185) * (0.92 + 0.14 * noise(vP * 22.0)), vec3(0.008, 0.007, 0.007), burn * (0.72 + 0.25 * hairs));
    vec3 rear = mix(plain, mix(b * 0.8, hair, behind), head);
    vec3 base = mix(rear, pic, max(seen, head * (1.0 - behind)));
    base = mix(base, flesh, side);
    // Light strips.
    float glow = smoothstep(0.1, 0.35, min(base.g, base.b) - base.r) * (1.0 - head);
    float ao = vOpen * vOpen * 0.8 + 0.2;
    float skin = head * smoothstep(0.03, 0.2, base.r - base.b) * smoothstep(0.1, 0.25, base.r);
    float key = max(dot(n, normalize(vec3(0.45, 0.6, 0.75))), 0.0), facing = max(dot(n, v), 0.0);
    // The picture carries its own light; the room adds a little more.
    vec3 c = base * (mix(0.62, 0.78, head) + vec3(0.9, 0.95, 1.1) * key * mix(1.5, 0.34, head) + 0.25 * n.y * (1.0 - head)) * mix(ao, 1.0, head * 0.55);
    float gloss = mix(0.05 + 0.03 * grain, 0.012, head), soft = mix(0.16, 0.5, head);
    float fres = gloss + (1.0 - gloss) * pow(1.0 - facing, 5.0) * mix(0.55, 0.06, head);
    c += room(r, soft) * fres * ao;
    c += vec3(0.08, 0.17, 1.0) * pow(1.0 - facing, 3.0) * ao * (0.35 + 0.45 * smoothstep(0.2, -0.7, n.z)) * mix(1.0, 0.3, head) * (1.0 - skin);
    c = mix(c, vec3(0.16, 0.42, 1.0) * 1.45 + 0.34 * facing, glow);
    // His glasses: black metal.
    if (vPart > 0.5 && vPart < 1.5) c = vec3(0.006, 0.006, 0.008) + room(r, 0.12) * (0.05 + 0.3 * pow(1.0 - facing, 5.0));
    // The floor lights his boots.
    c += vec3(0.05, 0.1, 0.6) * smoothstep(-3.0, -4.2, vP.y) * (0.5 - 0.5 * n.y) * 0.2;
    c += vec3(0.25, 0.42, 1.0) * smoothstep(-0.14, 0.0, line) * step(uShow, 0.999);
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }`;

// Light falling from the street lamps, which stand every 13 m on either side.
export const LAMPS = `
  float lampX(float i){ float side = mod(i, 2.0) > 0.5 ? 1.0 : -1.0; return 2.6 * sin((i + 0.5) * 13.0 / 104.0 * 6.2831853) + side * 3.85; }
  float pools(vec3 w){
    float i = floor(-w.z / 13.0), s = 0.0;
    for (int j = -1; j <= 1; j++) { float k = i + float(j); vec2 d = vec2(w.x - lampX(k), -w.z - (k + 0.5) * 13.0); s += exp(-dot(d, d) / 11.0); }
    return s * smoothstep(5.8, 4.5, w.y);
  }`;

/** Plain placement for the other sculpts, which share his light. */
const thingVert = `
  attribute vec4 extra;
  varying vec3 vN, vW, vV, vP, vIn; varying float vPart, vOpen; varying vec2 vMore;
  void main(){
    vP = position; vPart = extra.x; vOpen = extra.y; vMore = extra.zw;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz; vV = cameraPosition - w.xyz; vN = mat3(modelMatrix) * normal; vIn = vV * mat3(modelMatrix);
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;

const thingFrag = `
  varying vec3 vN, vW, vV, vP; varying float vPart, vOpen; varying vec2 vMore;
  ${NOISE}
  uniform vec3 uPaint; uniform float uBrake; varying vec3 vIn;
  ${LAMPS}
  // The street as the paint sees it: lamps passing overhead, a lit skyline
  // all round, dark road below.
  vec3 street(vec3 r, float soft){
    vec3 c = mix(vec3(0.03, 0.07, 0.42), vec3(0.005, 0.008, 0.03), smoothstep(-0.02, 0.45, r.y));
    float az = atan(r.x, r.z) * 5.0, tall = 0.1 + 0.24 * fract(sin(floor(az) * 17.3) * 43.7);
    float block = smoothstep(tall + soft * 0.2, tall - soft * 0.2, r.y) * smoothstep(-0.03, 0.02, r.y);
    vec2 q = vec2(az * 4.0, r.y * 42.0);
    float on = step(0.66, fract(sin(dot(floor(q), vec2(12.9, 78.2))) * 437.5)) * smoothstep(0.45, 0.2, abs(fract(q.x) - 0.5)) * smoothstep(0.45, 0.2, abs(fract(q.y) - 0.5));
    c = mix(c, vec3(0.008, 0.013, 0.05) + vec3(0.5, 0.62, 1.0) * mix(on, 0.12, smoothstep(0.03, 0.2, soft)), block);
    c = mix(c, vec3(0.006, 0.009, 0.026) + vec3(0.1, 0.13, 0.2) * pools(vW + r * 2.0), smoothstep(0.0, -0.06, r.y));
    if (r.y > 0.03) {
      float t = (5.7 - vW.y) / r.y; vec3 p = vW + r * t; float i = floor(-p.z / 13.0);
      for (int j = -1; j <= 1; j++) { float k = i + float(j); vec2 d = vec2((p.x - lampX(k)) / (1.1 + soft * 5.0), (-p.z - (k + 0.5) * 13.0) / (0.75 + soft * 7.0)); c += vec3(0.75, 0.86, 1.0) * exp(-dot(d, d) * 1.4) * 5.0 * exp(-t * 0.03); }
    }
    return c;
  }
  // Through the glass: two seats and a lit dashboard, with the street beyond.
  vec3 cabin(){
    vec3 d = normalize(-vIn), c = street(-normalize(vV), 0.12) * 0.3 + vec3(0.002, 0.003, 0.01);
    float dz = abs(d.z) < 0.02 ? 0.02 : d.z;
    vec3 q = vP + d * max((-0.62 - vP.z) / dz, 0.0);
    float dash = step(q.y, 0.94) * step(0.0, (-0.62 - vP.z) / dz);
    c = mix(c, vec3(0.003, 0.004, 0.012) + vec3(0.1, 0.24, 1.0) * (smoothstep(0.012, 0.0, abs(q.y - 0.915)) + 0.8 * smoothstep(0.17, 0.15, abs(q.x)) * smoothstep(0.05, 0.04, abs(q.y - 0.84))), dash);
    for (int i = 0; i < 2; i++) {
      float z = (d.z < 0.0) == (i == 0) ? 0.28 : 1.0, t = (z - vP.z) / dz; if (t < 0.0) continue;
      q = vP + d * t; float x = abs(abs(q.x) - 0.35);
      float rest = pow(pow(x / 0.12, 4.0) + pow(abs(q.y - 1.045) / 0.05, 4.0), 0.25), back = pow(pow(x / 0.235, 4.0) + pow(max(q.y - 0.7, 0.0) / 0.26, 4.0), 0.25), e = pow(min(rest, back), 6.0);
      c = mix(c, vec3(0.007, 0.01, 0.026) + vec3(0.02, 0.05, 0.24) * e * 0.6, smoothstep(1.06, 0.96, min(rest, back)));
    }
    return c;
  }
  void main(){
    vec3 n = normalize(vN), v = normalize(vV), r = reflect(-v, n);
    float part = floor(vPart + 0.5), ao = vOpen * vOpen * 0.85 + 0.15;
    vec3 base = vec3(0.009, 0.01, 0.015); float gloss = 0.03, soft = 0.45;
    if (part == 1.0) { base = vec3(0.016, 0.018, 0.026); gloss = 0.075; soft = 0.16; }
    if (part == 2.0) { base = vec3(0.045, 0.049, 0.065); gloss = 0.24; soft = 0.14; }
    float edge = smoothstep(0.1, 0.55, vMore.x) * smoothstep(0.25, 0.6, noise(vP * 34.0) + 0.2);
    float grain2 = noise(vP * vec3(90.0, 90.0, 90.0));
    if (part < 3.0) { base *= 0.8 + 0.4 * grain2; gloss *= 0.75 + 0.5 * noise(vP * 13.0); }
    // Cloth has a weave, plates wear at their edges.
    if (part == 0.0) base *= 0.75 + 0.5 * step(0.5, fract(vP.y * 60.0)) * step(0.5, fract((vP.x + vP.z) * 60.0));
    if (part == 1.0) { base = mix(base, vec3(0.11, 0.12, 0.15), edge); gloss = mix(gloss, 0.5, edge); }
    if (part == 6.0) { base = vec3(0.006, 0.009, 0.022); gloss = 0.07; soft = 0.03; }
    // Metallic paint under lacquer: full colour facing you, deep at the edges.
    if (part == 8.0) { float f = max(dot(n, v), 0.0); base = uPaint * (0.34 + 0.78 * f * f); gloss = 0.085; soft = 0.06; }
    float key = max(dot(n, normalize(vec3(0.45, 0.6, 0.75))), 0.0) * vMore.y;
    float fill = 0.5 + 0.5 * n.y;
    vec3 c = base * ao * (0.5 + 0.35 * fill + 1.5 * pools(vW) * max(n.y * 0.7 + 0.3, 0.0) + 0.5 * key * vec3(0.8, 0.88, 1.0));
    float fres = gloss + (1.0 - gloss) * pow(1.0 - max(dot(n, v), 0.0), 5.0) * 0.85;
    if (part == 6.0) c = cabin();
    c += street(r, soft) * fres * (0.35 + 0.65 * ao) * (part == 0.0 ? 0.4 : 1.0);
    // The sky is a broad soft light along every upper edge.
    if (part == 8.0) c += (uPaint * 0.8 + 0.06) * vec3(0.5, 0.66, 1.0) * smoothstep(0.35, 1.0, n.y) * 0.5 * ao;
    // The tail light colours the paint beside it.
    if (part == 8.0 || part == 0.0) c += vec3(0.5, 0.012, 0.01) * smoothstep(1.8, 2.25, vP.z) * exp(-abs(vP.y - 0.8) * 20.0) * 0.25 * uBrake;
    c += vec3(0.08, 0.17, 1.0) * pow(1.0 - max(dot(n, v), 0.0), 3.0) * 0.12 * ao * (0.35 + 0.65 * smoothstep(0.2, -0.7, n.z)) * 1.1;
    if (part == 9.0) c = vec3(1.9, 0.05, 0.03) * uBrake;
    if (part == 3.0) c = vec3(0.16, 0.34, 1.0) * 1.5 + 0.32 * max(dot(n, v), 0.0);
    c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14);
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }`;

export type FigureUniforms = { uTime: { value: number }; uWave: { value: number }; uLook: { value: THREE.Vector2 }; uShow: { value: number }; uHas: { value: number }; uSkin: { value: THREE.Texture | null } };

export function figureMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: figureVert,
    fragmentShader: figureFrag,
    uniforms: { uTime: { value: 0 }, uWave: { value: 0 }, uLook: { value: new THREE.Vector2() }, uShow: { value: 1 }, uHas: { value: 0 }, uSkin: { value: null } } satisfies FigureUniforms,
  });
}

/** For the car and its wheels. */
export function thingMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: thingVert,
    fragmentShader: thingFrag,
    uniforms: { uTime: { value: 0 }, uPaint: { value: new THREE.Color(PAINTS[0].color) }, uBrake: { value: 1 } },
  });
}

/** Feet to hair is 4.2 units; the origin is the top of his head. */
export const FIGURE_HEIGHT = 4.18;

const files: Record<string, Promise<ArrayBuffer>> = {};
export async function sculpt(name: string) {
  const file = (files[name] ??= fetch(`/figure/${name}.bin.gz`).then((r) => {
    if (!r.ok || !r.body) throw new Error("The figure did not load");
    return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  }));
  file.catch(() => delete files[name]);
  const buf = await file;
  const [nv, ni] = new Uint32Array(buf, 0, 2);
  const index = new Uint32Array(ni), pos = new Float32Array(nv * 3), nor = new Int16Array(nv * 4), extra = new Float32Array(nv * 4);
  const fine = 32767 / (name === "ali" ? 127 : 4000);
  let at = 8;
  const read = (src: ArrayLike<number>, n: number, set: (i: number, v: number) => void, wrap: (v: number) => number = (v) => v) => {
    for (let i = 0, v = 0; i < n; i++) set(i, (v = wrap(v + src[i])));
  };
  read(new Int32Array(buf, at, ni), ni, (i, v) => (index[i] = v));
  at += ni * 4;
  for (let a = 0; a < 3; a++, at += nv * 2) read(new Int16Array(buf, at, nv), nv, (i, v) => (pos[i * 3 + a] = v / 7000), (v) => (v << 16) >> 16);
  const byte = (v: number) => (v << 24) >> 24;
  for (let a = 0; a < 3; a++, at += nv * 2) read(new Int16Array(buf, at, nv), nv, (i, v) => (nor[i * 4 + a] = v * fine), (v) => (v << 16) >> 16);
  read(new Int8Array(buf, at, nv), nv, (i, v) => (extra[i * 4] = v), byte);
  at += nv;
  for (let a = 1; a < 4; a++, at += nv) read(new Int8Array(buf, at, nv), nv, (i, v) => (extra[i * 4 + a] = v / 127), byte);
  const g = new THREE.BufferGeometry();
  g.setIndex(new THREE.BufferAttribute(index, 1));
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(nor, 4), 3, 0, true));
  g.setAttribute("extra", new THREE.BufferAttribute(extra, 4));
  g.computeBoundingSphere();
  g.boundingSphere!.radius += 0.6;
  return g;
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
