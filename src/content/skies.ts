/**
 * The skies behind the inner pages' titles. `space` 0 is among the clouds, 1 is
 * orbit; yaw turns from the way the jet flies. Flown live by
 * components/world/LiveSkyScene.tsx, and photographed for its first picture by
 * tools/skies.mjs: run that after a change here.
 */
export const skies = {
  peaks: { space: 0, way: 610, yaw: 0.34, pitch: -0.02, fov: 40, peaks: 1 },
  sunset: { space: 0, way: 2300, yaw: -0.3, pitch: 0.05, fov: 34, peaks: 1 },
  ridge: { space: 0, way: 4170, yaw: 1.15, pitch: -0.03, fov: 42, peaks: 1.25 },
  cover: { space: 0, way: 900, yaw: -1.0, pitch: -0.06, fov: 46, peaks: 0 },
  edge: { space: 0.72, way: 5200, yaw: 0, pitch: 0.02, fov: 52, peaks: 0 },
  orbit: { space: 1, way: 800, yaw: 0, pitch: -0.07, fov: 50, peaks: 0 },
  moon: { space: 1, way: 3000, yaw: 0.16, pitch: 0.13, fov: 40, peaks: 0 },
  sunrise: { space: 1, way: 7000, yaw: -0.34, pitch: 0.02, fov: 36, peaks: 0 },
};
export type Sky = keyof typeof skies;

/** Where the mountains stand in each of them: x, z, size, turn. */
export const standing = (s: (typeof skies)[Sky]) =>
  s.peaks
    ? Array.from({ length: 16 }, (_, i) => {
        const a = -s.yaw + (((i * 0.37) % 1) - 0.5) * 1.5, far = 200 + ((i * 97) % 420);
        return [Math.sin(a) * far, -Math.cos(a) * far, (0.9 + ((i * 53) % 10) / 9) * s.peaks, i * 1.7];
      })
    : [];
