/**
 * One quality level for the whole site, decided from the device and then
 * corrected by what the frame rate actually does.
 *
 * `level` starts from cheap signals (cores, memory, coarse pointer, saved
 * data) and the fps probe in DeepSpace lowers it if the page cannot hold
 * ~40fps for a few seconds. Scenes read `perf.level` each frame for the
 * things they can change live (post-processing, frame skipping) and once
 * at mount for the things they cannot (point counts).
 */
export type PerfLevel = "high" | "medium" | "low";

export const perf: { level: PerfLevel; fps: number; software: boolean; noGL: boolean; saver: boolean } = {
  level: "high",
  fps: 60,
  /** True when the browser gives no WebGL context at all (blocked or switched off). */
  noGL: false,
  /** True when WebGL is running on the CPU (SwiftShader, llvmpipe, …). */
  software: false,
  /**
   * Power saver (2026-09-21): the battery is low and not charging, or the
   * reader asked for reduced data. Not a speed problem — the device may be
   * fast — so it does not lower `level`; the hero scene caps its frame rate
   * instead (InteractiveGalaxy), which is the one place the GPU burns.
   */
  saver: false,
};

let decided = false;

/*
 * Is WebGL a real GPU or a software rasteriser? Headless auditors
 * (Lighthouse, PageSpeed, most CI) and some locked-down desktops run
 * SwiftShader or llvmpipe, where every draw call is main-thread CPU time:
 * measured 2026-09-19, the galaxy alone produced 10-second long tasks and a
 * 31 s Total Blocking Time on the mobile audit. The fps probe would have
 * caught it, but only after ~4 s of that — too late for a page load. One
 * throwaway context, released immediately, answers it before any scene
 * mounts.
 */
function readRenderer(): string | null {
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") ?? c.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return null;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return renderer;
  } catch {
    return "";
  }
}

const SOFTWARE_GL = /swiftshader|llvmpipe|softpipe|software|mesa offscreen|microsoft basic render/i;

/*
 * Integrated Intel graphics start at "low" (2026-10-24). Ali: "the space
 * scroll on landing is not smooth". Cores and memory said "high" on his
 * Intel UHD laptop. Measured on the landing flight, real Chrome, production
 * build, wheel-scrolled: high 12 fps; medium 20 fps, then a 4 s freeze and
 * the fps probe stepped it to low anyway (every medium run ended at low);
 * low ~30 fps with no long task over 170 ms. Starting where the machine
 * ends up skips the freeze. A real GPU at "low" still keeps every vsync
 * (only a software rasteriser is capped). Intel Arc is a discrete card and
 * is left alone.
 */
const INTEGRATED_GL = /intel(?!.*\barc\b)/i;

/** What kind of rasteriser a WEBGL_debug_renderer_info string names. null = no WebGL at all. */
export function glTier(renderer: string | null): "software" | "integrated" | "discrete" {
  if (renderer === null || SOFTWARE_GL.test(renderer)) return "software";
  return INTEGRATED_GL.test(renderer) ? "integrated" : "discrete";
}

export function decidePerfLevel(): PerfLevel {
  if (decided || typeof window === "undefined") return perf.level;
  decided = true;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const cores = nav.hardwareConcurrency ?? 8;
  const mem = nav.deviceMemory ?? 8;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const saveData = nav.connection?.saveData === true;
  try {
    const saved = localStorage.getItem("space-os:perf");
    if (saved === "low" || saved === "medium") perf.level = saved;
  } catch {}
  if (saveData || cores <= 4 || mem <= 4) perf.level = "low";
  else if (coarse || cores <= 6) perf.level = perf.level === "low" ? "low" : "medium";
  const renderer = readRenderer();
  perf.noGL = renderer === null;
  const tier = glTier(renderer);
  perf.software = tier === "software";
  if (perf.software) perf.level = "low";
  else if (tier === "integrated") perf.level = "low";
  document.documentElement.dataset.perf = perf.level;
  if (perf.software) document.documentElement.dataset.gl = "software";
  watchPower();
  return perf.level;
}

/** Battery and reduced-data signals, kept current; announces changes as `space:power`. */
function watchPower() {
  const set = (on: boolean) => {
    if (perf.saver === on) return;
    perf.saver = on;
    if (on) document.documentElement.dataset.power = "saver";
    else delete document.documentElement.dataset.power;
    window.dispatchEvent(new CustomEvent("space:power", { detail: on }));
  };
  const reducedData = window.matchMedia?.("(prefers-reduced-data: reduce)");
  let battery = false;
  const update = () => set(battery || reducedData?.matches === true);
  reducedData?.addEventListener?.("change", update);
  const nav = navigator as Navigator & { getBattery?: () => Promise<{ level: number; charging: boolean; addEventListener: (t: string, f: () => void) => void }> };
  nav.getBattery?.()
    .then((b) => {
      const read = () => {
        battery = !b.charging && b.level <= 0.2;
        update();
      };
      b.addEventListener("levelchange", read);
      b.addEventListener("chargingchange", read);
      read();
    })
    .catch(() => update());
  update();
}

let lowFrames = 0;
/**
 * Feed from a render loop. Sustained slowness steps the level down once
 * and remembers it, so the next visit starts at the right level.
 */
export function reportFrame(dt: number) {
  const fps = 1 / Math.max(dt, 1e-3);
  perf.fps += (fps - perf.fps) * 0.05;
  if (perf.fps < 38) lowFrames++;
  else lowFrames = Math.max(0, lowFrames - 2);
  if (lowFrames > 150 && perf.level !== "low") {
    perf.level = perf.level === "high" ? "medium" : "low";
    lowFrames = 0;
    try {
      localStorage.setItem("space-os:perf", perf.level);
    } catch {}
    document.documentElement.dataset.perf = perf.level;
    window.dispatchEvent(new CustomEvent("space:perf", { detail: perf.level }));
  }
}
