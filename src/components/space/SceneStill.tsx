import styles from "./SceneStill.module.scss";

/**
 * A photograph of a scene, over its canvas until the canvas has drawn
 * (2026-12-22). A WebGL scene needs a second or more to load and compile, and
 * on a phone scrolled quickly the reader arrived first: a whole screen of
 * black where the galaxy, the black hole or the design tunnel should be. The still is the same
 * scene in its opening pose (tools/scene-stills.mjs), so the live one fades in
 * under it, and where WebGL never starts the picture simply stays.
 */
export default function SceneStill({ name, gone }: { name: "galaxy" | "hole" | "vortex"; gone: boolean }) {
  return (
    <picture className={styles.still} data-gone={gone || undefined} data-scene-still aria-hidden="true">
      <source media="(max-width: 767px)" srcSet={`/stills/${name}-phone.webp`} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/stills/${name}-desk.webp`} alt="" loading="lazy" decoding="async" />
    </picture>
  );
}
