import Image from "next/image";
import LiveCover from "./covers/LiveCover";
import styles from "./Figure.module.scss";

/**
 * One picture of a piece of work. `contain` shows a logo whole, with air around
 * it. `live` lets you play with it, if it is one of our own 3D covers.
 */
export default function Figure({
  src,
  alt,
  fit = "cover",
  live,
  priority,
  sizes = "(max-width: 760px) 92vw, 40vw",
}: {
  src?: string;
  alt: string;
  fit?: "cover" | "contain";
  live?: boolean;
  priority?: boolean;
  sizes?: string;
}) {
  if (!src) return null;
  if (live && src.startsWith("/covers/")) return <LiveCover src={src} alt={alt} priority={priority} />;
  return (
    <span className={styles.figure} data-fit={fit} data-tilt>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={styles.img} />
    </span>
  );
}
