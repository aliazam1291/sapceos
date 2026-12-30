"use client";

import { useState } from "react";
import Output from "./Output";
import styles from "./tools.module.scss";

const lines = (s: string) =>
  s
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

export default function ClaudeMdGenerator() {
  const [name, setName] = useState("Acme dashboard");
  const [about, setAbout] = useState("");
  const [stack, setStack] = useState("Next.js 16, TypeScript, Tailwind CSS");
  const [dev, setDev] = useState("npm run dev");
  const [build, setBuild] = useState("npm run build");
  const [test, setTest] = useState("npm test");
  const [conventions, setConventions] = useState("");
  const [rules, setRules] = useState("Never edit files under src/generated");

  const parts: string[] = [`# ${name.trim() || "Project"}`];
  if (about.trim()) parts.push(about.trim());
  const stackLines = lines(stack.replace(/;/g, "\n"));
  if (stackLines.length) parts.push(`## Stack\n${stackLines.map((l) => `- ${l}`).join("\n")}`);
  const cmds = [
    ["Dev server", dev],
    ["Build", build],
    ["Tests", test],
  ].filter(([, c]) => c.trim());
  if (cmds.length) parts.push(`## Commands\n${cmds.map(([k, c]) => `- ${k}: \`${c.trim()}\``).join("\n")}`);
  const conv = lines(conventions);
  if (conv.length) parts.push(`## Conventions\n${conv.map((l) => `- ${l}`).join("\n")}`);
  const r = lines(rules);
  if (r.length) parts.push(`## Rules\n${r.map((l) => `- ${l}`).join("\n")}`);
  const text = parts.join("\n\n") + "\n";

  return (
    <div className={styles.tool}>
      <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
        <label className={styles.field}>
          <span className={styles.label}>Project name</span>
          <input className={styles.input} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>What it is (optional)</span>
          <input className={styles.input} value={about} placeholder="An internal dashboard for the support team." onChange={(e) => setAbout(e.target.value)} />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>Stack</span>
          <input className={styles.input} value={stack} onChange={(e) => setStack(e.target.value)} />
          <span className={styles.hint}>Separate items with semicolons for one line each.</span>
        </label>
        <div className={styles.rowGrid}>
          <label className={styles.field}>
            <span className={styles.label}>Dev command</span>
            <input className={styles.input} value={dev} onChange={(e) => setDev(e.target.value)} />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Build command</span>
            <input className={styles.input} value={build} onChange={(e) => setBuild(e.target.value)} />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Test command</span>
            <input className={styles.input} value={test} onChange={(e) => setTest(e.target.value)} />
          </label>
        </div>
        <label className={styles.field}>
          <span className={styles.label}>Conventions, one per line</span>
          <textarea className={styles.textarea} value={conventions} placeholder={"Components live in src/components\nUse named exports"} onChange={(e) => setConventions(e.target.value)} />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>Rules Claude must not break, one per line</span>
          <textarea className={styles.textarea} value={rules} onChange={(e) => setRules(e.target.value)} />
        </label>
      </form>
      <Output label="CLAUDE.md" text={text} />
    </div>
  );
}
