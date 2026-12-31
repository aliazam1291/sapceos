import Image from "next/image";
import styles from "./Figure.module.scss";

/** One picture of a piece of work. `contain` shows a logo whole, with air around it. */
export default function Figure({
  src,
  alt,
  fit = "cover",
  priority,
  sizes = "(max-width: 760px) 92vw, 40vw",
}: {
  src?: string;
  alt: string;
  fit?: "cover" | "contain";
  priority?: boolean;
  sizes?: string;
}) {
  if (!src) return null;
  return (
    <span className={styles.figure} data-fit={fit}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={styles.img} />
    </span>
  );
}
