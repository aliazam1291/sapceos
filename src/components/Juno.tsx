"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import styles from "./Juno.module.scss";

const JunoPanel = dynamic(() => import("./JunoPanel"), { ssr: false });

/** The light that is always there. What she knows loads the first time she is asked. */
export default function Juno() {
  const path = usePathname();
  const [open, setOpen] = useState(false), [met, setMet] = useState(false);
  useEffect(() => {
    const on = () => {
      setMet(true);
      setOpen(true);
    };
    addEventListener("site:juno", on);
    return () => removeEventListener("site:juno", on);
  }, []);
  // In the game she is already in the cockpit.
  if (path === "/fly") return null;
  return (
    <>
      <button type="button" data-juno className={styles.orb} aria-expanded={open} aria-haspopup="dialog" onClick={() => (setMet(true), setOpen((o) => !o))}>
        <span className={styles.core} aria-hidden="true" />
        Ask Juno
      </button>
      {met ? <JunoPanel open={open} onClose={() => setOpen(false)} /> : null}
    </>
  );
}
